import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Tracks the device's reduce-motion preference, which maps to the OS setting on
 * iOS and Android and to `prefers-reduced-motion` on the web.
 */
export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    void AccessibilityInfo.isReduceMotionEnabled()
      .then((isEnabled) => {
        if (!isCancelled) {
          setPrefersReducedMotion(isEnabled);
        }
      })
      .catch(() => {
        // An unavailable accessibility API should not break the screen.
      });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setPrefersReducedMotion,
    );

    return () => {
      isCancelled = true;
      subscription.remove();
    };
  }, []);

  return prefersReducedMotion;
}
