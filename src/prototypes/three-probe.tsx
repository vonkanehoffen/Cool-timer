import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Mesh } from 'three';
import { Canvas, useFrame } from './fiber';
import type { ProbeProps } from './types';

function Gem({
  playing,
  onFrame,
}: ProbeProps & { onFrame: (angle: number) => void }) {
  const mesh = useRef<Mesh>(null);
  const sampledAt = useRef(0);
  useFrame((_, delta) => {
    if (!playing || !mesh.current) return;
    mesh.current.rotation.y += Math.min(delta, 0.1);
    mesh.current.rotation.x += Math.min(delta, 0.1) * 0.4;
    sampledAt.current += delta;
    if (sampledAt.current >= 1) {
      sampledAt.current = 0;
      onFrame(Math.round((mesh.current.rotation.y * 180) / Math.PI));
    }
  });
  return (
    <mesh ref={mesh}>
      <octahedronGeometry args={[1.2, 0]} />
      <meshStandardMaterial
        color="#be9aff"
        metalness={0.35}
        roughness={0.25}
        flatShading
      />
    </mesh>
  );
}

// Native R3F uses expo-gl (OpenGL ES). The iOS Simulator often leaves the
// canvas blank even when the context is ready and useFrame is running;
// confirm on a physical iPhone or Android. Not a scene bug.
export default function ThreeProbe({ playing }: ProbeProps) {
  const [ready, setReady] = useState(false);
  const [angle, setAngle] = useState(0);
  return (
    <View>
      <View style={styles.stage}>
        <Canvas
          gl={{ antialias: false }}
          camera={{ position: [0, 0, 4], fov: 45 }}
          onCreated={() => setReady(true)}
        >
          <color attach="background" args={['#171a2b']} />
          <ambientLight intensity={1.4} />
          <directionalLight position={[3, 4, 5]} intensity={3} />
          <Gem playing={playing} onFrame={setAngle} />
        </Canvas>
      </View>
      <Text style={styles.status}>
        {ready ? '3D context ready' : 'Creating 3D context…'}
        {` · rotation ${angle}°`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { width: 280, height: 200 },
  status: { color: '#bfc9d6', marginTop: 8 },
});
