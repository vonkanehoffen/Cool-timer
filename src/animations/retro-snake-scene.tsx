import { Canvas, Group, RoundedRect } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { AnimationProps } from './types';

const PREFERRED_CELL_SIZE = 28;
const MIN_COLUMNS = 6;
const MIN_ROWS = 4;
/** Length of the snake before a countdown starts, in cells. */
const RESTING_LENGTH = 3;
const SEGMENT_SCALE = 0.82;

const TAIL_RGB = [47, 90, 42];
const HEAD_RGB = [184, 255, 101];

type Grid = {
  columns: number;
  rows: number;
  cellSize: number;
  offsetX: number;
  offsetY: number;
};

function measureGrid(width: number, height: number): Grid {
  const columns = Math.max(
    MIN_COLUMNS,
    Math.floor(width / PREFERRED_CELL_SIZE),
  );
  const rows = Math.max(MIN_ROWS, Math.floor(height / PREFERRED_CELL_SIZE));
  const cellSize = Math.min(width / columns, height / rows);

  return {
    columns,
    rows,
    cellSize,
    offsetX: (width - columns * cellSize) / 2,
    offsetY: (height - rows * cellSize) / 2,
  };
}

/**
 * The snake grows along a fixed boustrophedon path: left to right across one
 * row, right to left across the next. Following it to the end covers every
 * cell, which is what makes a finished countdown fill the screen.
 */
function cellPosition(index: number, grid: Grid) {
  const row = Math.floor(index / grid.columns);
  const indexInRow = index % grid.columns;
  const column = row % 2 === 0 ? indexInRow : grid.columns - 1 - indexInRow;

  return {
    x: grid.offsetX + column * grid.cellSize,
    y: grid.offsetY + row * grid.cellSize,
  };
}

function segmentColor(position: number): string {
  const channels = TAIL_RGB.map((tail, index) =>
    Math.round(tail + (HEAD_RGB[index] - tail) * position),
  );

  return `rgb(${channels[0]}, ${channels[1]}, ${channels[2]})`;
}

/**
 * A snake that lengthens as the countdown elapses until it fills the stage.
 *
 * Its length is read from `progress` every render rather than advanced by a
 * timer, so it lands on the right length however it got there — resumed,
 * restored from the background, or selected midway through a countdown.
 */
export default function RetroSnakeScene({ progress, status }: AnimationProps) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );
  const headGlow = useSharedValue(0.35);

  // The glow keeps breathing while the countdown is paused: pausing stops the
  // snake growing, it does not freeze the rendering.
  useEffect(() => {
    headGlow.value = withRepeat(
      withTiming(0.75, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );

    return () => cancelAnimation(headGlow);
  }, [headGlow]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;

    if (width > 0 && height > 0) {
      setSize((current) =>
        current?.width === width && current?.height === height
          ? current
          : { width, height },
      );
    }
  };

  return (
    <View onLayout={onLayout} style={styles.root}>
      {size === null ? null : (
        <SnakeCanvas
          grid={measureGrid(size.width, size.height)}
          headGlow={headGlow}
          progress={progress}
          status={status}
        />
      )}
    </View>
  );
}

type SnakeCanvasProps = Pick<AnimationProps, 'progress' | 'status'> & {
  grid: Grid;
  headGlow: ReturnType<typeof useSharedValue<number>>;
};

function SnakeCanvas({ grid, headGlow, progress, status }: SnakeCanvasProps) {
  const totalCells = grid.columns * grid.rows;
  const grownCells = Math.round(progress * totalCells);
  const length =
    status === 'idle'
      ? RESTING_LENGTH
      : Math.min(totalCells, Math.max(RESTING_LENGTH, grownCells));
  const segmentSize = grid.cellSize * SEGMENT_SCALE;
  const segmentInset = (grid.cellSize - segmentSize) / 2;
  const cornerRadius = segmentSize / 4;
  const head = cellPosition(length - 1, grid);

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Group opacity={status === 'paused' ? 0.72 : 1}>
        {Array.from({ length }, (_, index) => {
          const { x, y } = cellPosition(index, grid);

          return (
            <RoundedRect
              color={segmentColor(length === 1 ? 1 : index / (length - 1))}
              height={segmentSize}
              key={index}
              r={cornerRadius}
              width={segmentSize}
              x={x + segmentInset}
              y={y + segmentInset}
            />
          );
        })}
      </Group>
      <Group opacity={headGlow}>
        <RoundedRect
          color="#b8ff65"
          height={grid.cellSize}
          r={cornerRadius}
          width={grid.cellSize}
          x={head.x}
          y={head.y}
        />
      </Group>
    </Canvas>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, width: '100%' } });
