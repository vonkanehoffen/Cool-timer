import PlainBar from './plain-bar';
import type { AnimationDefinition } from './types';

/**
 * Every selectable animation. Adding one means adding an entry here; nothing
 * in the timer engine changes. See this folder's README for the full guide.
 */
export const ANIMATIONS = [
  {
    id: 'plain-bar',
    name: 'Plain bar',
    description: 'A bar that fills as the countdown elapses.',
    component: PlainBar,
    requires: [],
  },
] as const satisfies readonly AnimationDefinition[];

export type AnimationId = (typeof ANIMATIONS)[number]['id'];

export const DEFAULT_ANIMATION_ID: AnimationId = 'plain-bar';

/**
 * Looks up a definition by an id of unknown provenance, such as a stored
 * preference naming an animation that no longer exists.
 */
export function findAnimation(id: string): AnimationDefinition | undefined {
  return ANIMATIONS.find((animation) => animation.id === id);
}

export function getAnimation(id: AnimationId): AnimationDefinition {
  const animation = findAnimation(id);

  if (animation === undefined) {
    throw new Error(`Unknown animation id: ${id}`);
  }

  return animation;
}
