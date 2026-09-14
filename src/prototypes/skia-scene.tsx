import { Canvas, Circle, Fill, Rect } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { ProbeProps } from './types';

export default function SkiaScene({ playing }: ProbeProps) {
  const x = useSharedValue(40);
  useEffect(() => {
    if (playing) {
      x.value = withRepeat(
        withTiming(240, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        -1,
        true,
      );
    } else {
      cancelAnimation(x);
    }
    return () => cancelAnimation(x);
  }, [playing, x]);

  return (
    <Canvas style={styles.canvas}>
      <Fill color="#101c20" />
      {Array.from({ length: 10 }, (_, i) => (
        <Rect
          key={i}
          x={20 + i * 26}
          y={146}
          width={18}
          height={18}
          color="#29423c"
        />
      ))}
      <Circle cx={x} cy={90} r={22} color="#b8ff65" />
    </Canvas>
  );
}

const styles = StyleSheet.create({ canvas: { width: 280, height: 200 } });
