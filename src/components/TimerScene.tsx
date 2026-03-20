import { Suspense, useEffect, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  CuboidCollider,
  Physics,
  RigidBody,
  type RapierRigidBody,
} from '@react-three/rapier'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'

export type CubeSpawn = {
  id: string
  position: [number, number, number]
  color: string
}

const CUBE = 0.38
const TOTAL_CUBES = 220
const ARENA = { halfW: 3.65, halfD: 1.75, floorY: 0 }

function hueForIndex(i: number) {
  return `hsl(${(i * 47 + 210) % 360} 72% 58%)`
}

function Arena() {
  const t = ARENA.halfW + 0.2
  const d = ARENA.halfD + 0.2
  const wallH = 4.2
  const midY = wallH / 2 + 0.05

  return (
    <>
      <RigidBody type="fixed" position={[0, -0.2, 0]} colliders={false}>
        <CuboidCollider args={[ARENA.halfW, 0.2, ARENA.halfD]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-t, midY, 0]} colliders={false}>
        <CuboidCollider args={[0.2, wallH, ARENA.halfD]} />
      </RigidBody>
      <RigidBody type="fixed" position={[t, midY, 0]} colliders={false}>
        <CuboidCollider args={[0.2, wallH, ARENA.halfD]} />
      </RigidBody>
      <RigidBody type="fixed" position={[0, midY, -d]} colliders={false}>
        <CuboidCollider args={[ARENA.halfW, wallH, 0.2]} />
      </RigidBody>
      <RigidBody type="fixed" position={[0, midY, d]} colliders={false}>
        <CuboidCollider args={[ARENA.halfW, wallH, 0.2]} />
      </RigidBody>
    </>
  )
}

function FallingCube({
  position,
  color,
}: {
  position: [number, number, number]
  color: string
}) {
  const body = useRef<RapierRigidBody>(null)

  useEffect(() => {
    const b = body.current
    if (!b) return
    const w = (Math.random() - 0.5) * 0.9
    const wx = (Math.random() - 0.5) * 0.35
    const wz = (Math.random() - 0.5) * 0.35
    b.setLinvel({ x: w, y: -0.5 - Math.random() * 0.8, z: wz }, true)
    b.setAngvel({ x: wx, y: (Math.random() - 0.5) * 0.5, z: wx }, true)
  }, [])

  return (
    <RigidBody
      ref={body}
      position={position}
      colliders="cuboid"
      restitution={0.12}
      friction={0.65}
      linearDamping={0.08}
      angularDamping={0.15}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[CUBE, CUBE, CUBE]} />
        <meshStandardMaterial
          color={color}
          metalness={0.35}
          roughness={0.42}
          envMapIntensity={0.85}
        />
      </mesh>
    </RigidBody>
  )
}

function CubeSpawner({
  fillProgressRef,
  epoch,
  onSpawn,
}: {
  fillProgressRef: MutableRefObject<number>
  epoch: number
  onSpawn: (c: CubeSpawn) => void
}) {
  const spawned = useRef(0)
  const epochRef = useRef(epoch)

  useEffect(() => {
    epochRef.current = epoch
    spawned.current = 0
  }, [epoch])

  useFrame(() => {
    const progress = Math.min(1, Math.max(0, fillProgressRef.current))
    const target = Math.floor(progress * TOTAL_CUBES)
    while (spawned.current < target) {
      const i = spawned.current++
      const x = (Math.random() - 0.5) * 2 * (ARENA.halfW - CUBE)
      const z = (Math.random() - 0.5) * 2 * (ARENA.halfD - CUBE)
      const y = 4.2 + Math.random() * 2.4 + (i % 5) * 0.08
      onSpawn({
        id: `${epochRef.current}-${i}`,
        position: [x, y, z],
        color: hueForIndex(i),
      })
    }
  })

  return null
}

function SceneContent({
  cubes,
  physicsKey,
  epoch,
  fillProgressRef,
  onSpawn,
}: {
  cubes: CubeSpawn[]
  physicsKey: number
  epoch: number
  fillProgressRef: MutableRefObject<number>
  onSpawn: (c: CubeSpawn) => void
}) {
  return (
    <Physics key={physicsKey} gravity={[0, -22, 0]} interpolate>
      <Arena />
      <CubeSpawner
        fillProgressRef={fillProgressRef}
        epoch={epoch}
        onSpawn={onSpawn}
      />
      {cubes.map((c) => (
        <FallingCube key={c.id} position={c.position} color={c.color} />
      ))}
    </Physics>
  )
}

export function TimerScene({
  cubes,
  physicsKey,
  epoch,
  fillProgressRef,
  onSpawn,
}: {
  cubes: CubeSpawn[]
  physicsKey: number
  epoch: number
  fillProgressRef: MutableRefObject<number>
  onSpawn: (c: CubeSpawn) => void
}) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 3.2, 10.2], fov: 42, near: 0.1, far: 80 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      dpr={[1, 2]}
    >
      <color attach="background" args={['#070712']} />
      <fog attach="fog" args={['#070712', 12, 28]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        castShadow
        position={[6, 14, 8]}
        intensity={1.35}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={40}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[-5, 5, 4]} intensity={0.4} color="#8b9cff" />
      <Suspense fallback={null}>
        <Environment preset="city" environmentIntensity={0.55} />
        <SceneContent
          cubes={cubes}
          physicsKey={physicsKey}
          epoch={epoch}
          fillProgressRef={fillProgressRef}
          onSpawn={onSpawn}
        />
      </Suspense>
    </Canvas>
  )
}

export { TOTAL_CUBES }
