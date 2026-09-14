import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { lazy } from 'react';
import type { AnimationProps } from './types';

/**
 * On the web, Skia's CanvasKit WebAssembly has to be loaded before any Skia
 * component is imported. Suspending here lets the animation host show its
 * loading state, and a failure reaches the host's error boundary.
 */
const RetroSnakeScene = lazy(async () => {
  await LoadSkiaWeb({ locateFile: (file) => `/${file}` });

  return import('./retro-snake-scene');
});

export default function RetroSnake(props: AnimationProps) {
  return <RetroSnakeScene {...props} />;
}
