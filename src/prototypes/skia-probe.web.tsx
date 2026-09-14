import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useEffect, useState, type ComponentType } from 'react';
import { Text } from 'react-native';
import type { ProbeProps } from './types';

export default function SkiaProbe(props: ProbeProps) {
  const [Scene, setScene] = useState<ComponentType<ProbeProps> | null>(null);
  const [error, setError] = useState<string>();
  useEffect(() => {
    let mounted = true;
    LoadSkiaWeb({ locateFile: (file) => `/${file}` })
      .then(() => import('./skia-scene'))
      .then((module) => {
        if (mounted) setScene(() => module.default);
      })
      .catch((reason: unknown) => {
        if (mounted) setError(String(reason));
      });
    return () => {
      mounted = false;
    };
  }, []);
  if (error)
    return <Text accessibilityRole="alert">Skia unavailable: {error}</Text>;
  return Scene ? <Scene {...props} /> : <Text>Loading Skia…</Text>;
}
