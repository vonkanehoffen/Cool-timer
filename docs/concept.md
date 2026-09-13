# Cool Timer

Create an app that functions as a standard countdown timer but with interesting, interchangable animations.

Use Expo as the base framework and ensure it is deployable to web, Android and iOS.

Animations can be created using Skia, React Three Fiber and Rapier as their main tools:

```text
2D
────────────────────────
Skia                 rendering
Rapier 2D            physics
Reanimated           animation/state

3D
────────────────────────
Three.js / R3F       rendering
Rapier 3D            physics
```

There should be a global UI for setting the timer and selecting the animation.

Animations should be separate React components that all take common props: total time & time remaining: The architecture should be extensible as we'll want to add new animations in future.
