# Animations

An animation is a component that draws the passage of a countdown. It reads the
timer; it never drives it. The contract, the registry and the host live here,
alongside the animation components themselves.

## Props contract

Every animation receives `AnimationProps`:

| Prop              | Unit / range                             | Meaning                           |
| ----------------- | ---------------------------------------- | --------------------------------- |
| `totalTimeMs`     | ms, `MIN_DURATION_MS`–`MAX_DURATION_MS`  | The selected duration             |
| `timeRemainingMs` | ms, `0`–`totalTimeMs`                    | Time left                         |
| `progress`        | `0`–`1`                                  | Elapsed fraction of the countdown |
| `status`          | `idle`, `running`, `paused`, `completed` | Playback status                   |

All time values are finite numbers in milliseconds, matching the timer engine's
contract in `src/timer/README.md`.

`progress` is computed once by the host with `toProgress`, so every animation
agrees on it. A zero-length or invalid duration resolves to `1` rather than
dividing by zero: a countdown with no time in it is already over, and reporting
`1` stops an animation stalling on its first frame.

## Using status

Status gates what the timer drives. It does not gate the frame loop.

- `idle` — nothing has started. Draw the empty stage.
- `running` — emit progress-driven behavior: spawn, grow, advance.
- `paused` — stop emitting, but keep rendering and simulating. Physics does not
  freeze; anything already in flight settles as usual.
- `completed` — draw the finished state, the visual the animation has been
  building toward.

Two rules make that work over long durations and across backgrounding:

1. **Derive from `progress`, not from elapsed seconds.** Budget the whole
   animation across `0`–`1`, so a 24-hour countdown behaves like a 1-minute one.
2. **Reconcile toward a target each frame**, rather than reacting to individual
   ticks. Ask what the scene _should_ look like at the current progress and
   close the gap. Returning from the background jumps progress forward, and a
   reconciling animation absorbs that in one step. It also means an animation
   selected midway through a countdown renders the right thing immediately.

## Lifecycle

The host remounts an animation whenever the timer returns to `idle`, so a reset
rebuilds it from nothing. Release frame loops, physics worlds, GPU resources and
timers in ordinary effect cleanup and reset needs no separate path.

Switching animations during a countdown unmounts one component and mounts
another. The timer is untouched and keeps running.

Render failures — a rendering engine missing or failing to initialize on a given
platform — are caught per animation by `AnimationBoundary` and shown as a
message on the stage. A component that suspends while loading an engine shows
the host's loading message.

## Adding an animation

1. Write a component that takes `AnimationProps` and renders from them. Keep all
   state internal, and clean it up on unmount.
2. Register it in `registry.ts` with a stable `id` (it gets persisted, so never
   rename one), a display `name`, a `description` and the engines it `requires`.
3. Nothing in `src/timer` changes.

## The animations

`plain-bar.tsx` is the reference implementation: engine-free, driven only by
`progress` and `status`, and the simpler visual option for reduced-motion
preferences.

`retro-snake-scene.tsx` draws on Skia and animates its head glow with
Reanimated. Its route through the grid is laid out once on mount, so its length
is a plain function of `progress`.

`falling-gems.tsx` renders with Three.js through React Three Fiber and simulates
with `cannon-es`. It is the case the reconcile rule was written for: `progress`
says how many gems should have dropped by now, and the pile catches up by
spawning the difference. Pausing needs no case of its own — progress stops
advancing, so no new gems come due, while the simulation keeps running and the
gems already falling land as usual.
