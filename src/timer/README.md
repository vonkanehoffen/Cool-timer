# Timer logic

Countdown state, duration validation and lifecycle persistence live here,
independently of rendering. First-release behavior is recorded in
`docs/todo.md`.

## Contract

All engine time values are finite numbers in **milliseconds**. A selected
duration is between `MIN_DURATION_MS` (1 second) and `MAX_DURATION_MS` (24
hours), inclusive. `remainingTimeMs` is clamped to the range from zero through
`selectedDurationMs`.

`useCountdown()` exposes the explicit statuses `idle`, `running`, `paused` and
`completed`, plus `setDuration`, `start`, `pause`, `resume` and `reset` actions.
Animation components should consume its status, `selectedDurationMs` and
`remainingTimeMs`; they must not advance or persist countdown state themselves.

The running timer stores an absolute deadline and derives every update from
`Date.now()`. Delayed JavaScript callbacks therefore do not add drift. The hook
also recalculates on foregrounding and restores its state from AsyncStorage.
Restoring an elapsed countdown produces `completed` without calling
`onComplete`. Returning from the background after the deadline behaves the same
way, so reopening the app or tab cannot play a late chime. Paused countdowns
restore with exactly their saved remaining time.

## Duration input

Pass the three text input values to `validateDurationFields`. Empty individual
fields are treated as zero; non-integers, zero total duration, values over 24
hours, and minute/second values over 59 return a user-facing validation message.
Only call `setDuration` with a successful result.

```tsx
const duration = validateDurationFields({ hours, minutes, seconds });

if (duration.isValid) {
  timer.setDuration(duration.durationMs);
}
```
