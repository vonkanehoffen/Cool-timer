import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Color, Object3D, type InstancedMesh } from 'three';
import type { AnimationProps } from '../types';
import { Canvas, useFrame } from './fiber';
import { createGemWorld } from './gems-world';

const GEM_COLORS = ['#b8ff65', '#65e0ff', '#ff9ad5', '#ffd166', '#9d7bff'];
/** Caught-up gems arrive over a few frames rather than all at once. */
const MAX_ARRIVALS_PER_FRAME = 2;
const FIXED_STEP = 1 / 60;
const MAX_FRAME_DELTA = 0.1;

/**
 * Gemstones that drop from the top of the stage and pile up inside an invisible
 * box the size of the screen, filling it as the countdown ends.
 *
 * How many gems should have fallen is read from `progress`, so the pile tracks
 * the countdown however it got here. The simulation itself never stops: pausing
 * stops new gems arriving, while the ones already falling land as usual.
 */
export default function FallingGems({ progress, status }: AnimationProps) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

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
        <Canvas
          camera={{ position: [0, 0, 800], near: 1, far: 4000 }}
          gl={{ antialias: true }}
          orthographic
          style={StyleSheet.absoluteFill}
        >
          <ambientLight intensity={1.1} />
          <directionalLight intensity={2.4} position={[300, 500, 600]} />
          <directionalLight intensity={0.7} position={[-400, -150, 300]} />
          <GemPile
            height={size.height}
            key={`${size.width}x${size.height}`}
            progress={progress}
            status={status}
            width={size.width}
          />
        </Canvas>
      )}
    </View>
  );
}

type GemPileProps = Pick<AnimationProps, 'progress' | 'status'> & {
  width: number;
  height: number;
};

function GemPile({ height, progress, status, width }: GemPileProps) {
  const mesh = useRef<InstancedMesh>(null);
  const placement = useMemo(() => new Object3D(), []);
  const color = useMemo(() => new Color(), []);
  const gemWorld = useMemo(
    () => createGemWorld(width, height),
    [width, height],
  );

  useFrame((_, delta) => {
    const instances = mesh.current;

    if (instances === null) {
      return;
    }

    const { capacity, gems, world } = gemWorld;
    const arrivals = Math.min(
      MAX_ARRIVALS_PER_FRAME,
      dueGemCount(progress, status, capacity) - gems.length,
    );

    for (let arrival = 0; arrival < arrivals; arrival += 1) {
      gemWorld.addGem(Math.random);
      instances.setColorAt(
        gems.length - 1,
        color.set(GEM_COLORS[Math.floor(Math.random() * GEM_COLORS.length)]),
      );

      if (instances.instanceColor !== null) {
        instances.instanceColor.needsUpdate = true;
      }
    }

    world.step(FIXED_STEP, Math.min(delta, MAX_FRAME_DELTA), 4);

    for (let index = 0; index < gems.length; index += 1) {
      const { body, scale } = gems[index];

      placement.position.set(body.position.x, body.position.y, body.position.z);
      placement.quaternion.set(
        body.quaternion.x,
        body.quaternion.y,
        body.quaternion.z,
        body.quaternion.w,
      );
      placement.scale.setScalar(scale);
      placement.updateMatrix();
      instances.setMatrixAt(index, placement.matrix);
    }

    instances.count = gems.length;
    instances.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      args={[undefined, undefined, gemWorld.capacity]}
      // Nothing has dropped yet on the first frame.
      count={0}
      // The bounding volume is derived from the instance matrices once, while
      // they are all still empty, so leaving culling on hides the whole pile.
      frustumCulled={false}
      ref={mesh}
    >
      <icosahedronGeometry args={[gemWorld.radius, 0]} />
      <meshStandardMaterial flatShading metalness={0.35} roughness={0.28} />
    </instancedMesh>
  );
}

/**
 * How many gems should have dropped by now. Pausing needs no case of its own:
 * progress stops advancing, so no new gems come due, while the ones already in
 * the air keep falling.
 */
function dueGemCount(
  progress: number,
  status: AnimationProps['status'],
  capacity: number,
): number {
  if (status === 'idle') {
    return 0;
  }

  if (status === 'completed') {
    return capacity;
  }

  return Math.min(capacity, Math.round(progress * capacity));
}

const styles = StyleSheet.create({ root: { flex: 1, width: '100%' } });
