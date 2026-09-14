import {
  Canvas,
  Circle,
  Group,
  Path,
  Skia,
  type SkPath,
} from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { AnimationProps } from '../types';
import { createSnakePath, type GridPoint } from './snake-path';

const PREFERRED_CELL_SIZE = 30;
const MIN_COLUMNS = 6;
const MIN_ROWS = 4;
/** Length of the snake before a countdown starts, in cells. */
const RESTING_LENGTH = 4;
/** Body thickness as a fraction of a cell, leaving a gap between coils. */
const BODY_SCALE = 0.76;
const BODY_COLOR = 'rgb(106, 173, 68)';
const HEAD_COLOR = '#b8ff65';

type Grid = {
  columns: number;
  rows: number;
  cellSize: number;
  offsetX: number;
  offsetY: number;
};

/** The route is built from 2x2 blocks, so both dimensions have to be even. */
function toEven(value: number): number {
  return Math.max(2, value - (value % 2));
}

function measureGrid(width: number, height: number): Grid {
  const columns = toEven(
    Math.max(MIN_COLUMNS, Math.floor(width / PREFERRED_CELL_SIZE)),
  );
  const rows = toEven(
    Math.max(MIN_ROWS, Math.floor(height / PREFERRED_CELL_SIZE)),
  );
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
  // Fixed for the life of this snake, so its route holds still while it grows.
  // A reset remounts the animation, which lays out a fresh route.
  const [seed] = useState(() => Math.floor(Math.random() * 0x7fffffff));
  const headGlow = useSharedValue(0.35);

  // The glow keeps breathing while the countdown is paused: pausing stops the
  // snake growing, it does not freeze the rendering.
  useEffect(() => {
    headGlow.value = withRepeat(
      withTiming(0.8, { duration: 900, easing: Easing.inOut(Easing.quad) }),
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
          headGlow={headGlow}
          height={size.height}
          progress={progress}
          seed={seed}
          status={status}
          width={size.width}
        />
      )}
    </View>
  );
}

type SnakeCanvasProps = Pick<AnimationProps, 'progress' | 'status'> & {
  width: number;
  height: number;
  seed: number;
  headGlow: SharedValue<number>;
};

function SnakeCanvas({
  headGlow,
  height,
  progress,
  seed,
  status,
  width,
}: SnakeCanvasProps) {
  const grid = useMemo(() => measureGrid(width, height), [width, height]);
  const route = useMemo(
    () => createSnakePath(grid.columns, grid.rows, seed),
    [grid.columns, grid.rows, seed],
  );

  const grownCells = Math.round(progress * route.length);
  const length =
    status === 'idle'
      ? Math.min(route.length, RESTING_LENGTH)
      : Math.min(route.length, Math.max(RESTING_LENGTH, grownCells));
  const bodyWidth = grid.cellSize * BODY_SCALE;
  const body = useMemo(
    () => buildBody(route, length, grid),
    [grid, length, route],
  );
  const head = cellCenter(route[length - 1], grid);

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Group opacity={status === 'paused' ? 0.72 : 1}>
        <Path
          color={BODY_COLOR}
          path={body}
          strokeCap="round"
          strokeJoin="round"
          strokeWidth={bodyWidth}
          style="stroke"
        />
        <Circle
          color={HEAD_COLOR}
          cx={head.x}
          cy={head.y}
          r={bodyWidth * 0.5}
        />
      </Group>
      <Group opacity={headGlow}>
        <Circle
          color={HEAD_COLOR}
          cx={head.x}
          cy={head.y}
          r={bodyWidth * 0.72}
        />
      </Group>
    </Canvas>
  );
}

function cellCenter(point: GridPoint, grid: Grid) {
  return {
    x: grid.offsetX + (point.column + 0.5) * grid.cellSize,
    y: grid.offsetY + (point.row + 0.5) * grid.cellSize,
  };
}

/**
 * Draws the body as a single stroked line through the cells the snake occupies,
 * rather than a square per cell, so it reads as one joined body. Round joins
 * carry it around the corners of its route.
 */
function buildBody(route: GridPoint[], length: number, grid: Grid): SkPath {
  const path = Skia.Path.Make();
  const start = cellCenter(route[0], grid);

  path.moveTo(start.x, start.y);

  if (length === 1) {
    // A zero-length stroke with a round cap draws the dot the snake starts as.
    path.lineTo(start.x, start.y);
  }

  for (let step = 1; step < length; step += 1) {
    const point = cellCenter(route[step], grid);

    path.lineTo(point.x, point.y);
  }

  return path;
}

const styles = StyleSheet.create({ root: { flex: 1, width: '100%' } });
