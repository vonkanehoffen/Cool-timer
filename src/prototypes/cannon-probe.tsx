import * as CANNON from 'cannon-es';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type ProbeResult =
  | { status: 'running' }
  | { status: 'ready'; finalY: number }
  | { status: 'failed'; message: string };

export default function CannonProbe() {
  const result = useMemo<ProbeResult>(() => {
    try {
      const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.81, 0) });
      const ball = new CANNON.Body({
        mass: 1,
        position: new CANNON.Vec3(0, 5, 0),
        shape: new CANNON.Sphere(0.5),
      });
      const ground = new CANNON.Body({
        mass: 0,
        position: new CANNON.Vec3(0, -0.5, 0),
        shape: new CANNON.Box(new CANNON.Vec3(5, 0.5, 5)),
      });

      world.addBody(ball);
      world.addBody(ground);
      for (let step = 0; step < 180; step += 1) world.step(1 / 60);

      const finalY = ball.position.y;
      if (finalY < 0.45 || finalY > 0.55) {
        throw new Error(`Expected the ball to rest near y=0.5, got ${finalY}.`);
      }

      return { status: 'ready', finalY };
    } catch (error) {
      return {
        status: 'failed',
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.status} testID="cannon-status">
        {result.status === 'running' && 'Running 3D physics check…'}
        {result.status === 'ready' && 'cannon-es 3D physics ready'}
        {result.status === 'failed' && `cannon-es failed: ${result.message}`}
      </Text>
      {result.status === 'ready' && (
        <Text style={styles.detail}>
          A ball fell from y=5 and settled on the floor at y=
          {result.finalY.toFixed(2)}.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  status: { color: '#b8ff65', fontWeight: '600' },
  detail: { color: '#bfc9d6', fontSize: 13 },
});
