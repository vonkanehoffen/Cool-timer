# Cool Timer — Todo

Build an Expo countdown timer for web, Android and iOS with interchangeable animation components. Based on [the concept](concept.md).

## 1. Define the first release

- [x] Decide the supported duration range and the default timer duration: **1 second to 24 hours**, inclusive; default **5 minutes**; hours/minutes/seconds inputs.
- [x] Define timer controls: **Start**, **Pause**, **Resume** and **Reset**. Reset stops the countdown and restores the selected duration. Duration is editable before starting and after resetting or completing; it is locked while running or paused.
- [x] Define completion behavior: stop at zero, show the animation's finished state and **“Time’s up!”**, and offer **Start again** using the same duration. Include an optional short chime; defer vibration and background notifications.
- [x] Choose two initial animations with distinct visual styles:
  - **2D retro snake:** a snake gets longer and longer until it fills the screen, indicating time is up.
  - **3D falling gemstones:** gemstones drop from the top of the screen and gradually fill an invisible box bounded by the screen's edges, reaching a full screen at completion.
- [x] Define lifecycle behavior: running countdowns continue while the app is backgrounded or a browser tab is hidden and survive app restarts. Reopening restores the remaining time, or shows **“Time’s up!”** if the countdown finished meanwhile, without a late chime. Paused timers stay paused across restarts.

## 2. Set up Expo and validate rendering options

- [x] Create and link the EAS project under **kane.clover**: [cool-timer](https://expo.dev/accounts/kane.clover/projects/cool-timer).

- [x] Scaffold an Expo project with TypeScript and commands for web, Android and iOS.
- [x] Establish folders for timer logic, shared UI and animation components.
- [x] Run the starter app in a browser, an Android emulator and an iOS simulator. Verified on 2026-09-13: Chromium, Pixel 8a API 36 and iPhone 16e / iOS 26.2, using SDK 57 Expo Go on native platforms. See [platform validation](platform-validation.md).
- [x] Prototype Skia rendering and Reanimated integration on all three platforms, including any required web initialization.
- [x] Prototype Three.js / React Three Fiber on all three platforms and document platform-specific setup.
- [x] Evaluate Rapier 2D and 3D where an initial animation needs physics. Both `@dimforge/rapier2d-compat` and `@dimforge/rapier3d-compat` bundled and ran on web, but failed at runtime in Expo Go on iOS and Android because Hermes does not provide the `WebAssembly` global. Do not use Rapier for the shared native/web implementation.
- [x] Record the supported rendering combinations and choose the stack for each initial animation: Skia + Reanimated for the 2D retro snake, and Three.js + React Three Fiber + `cannon-es` for the 3D falling gemstones. See [platform validation](platform-validation.md#selected-rendering-stacks).
- [x] Set up formatting, linting and TypeScript checks.

## 3. Build the countdown engine

- [x] Keep countdown state independent of animation components.
- [x] Model idle, running, paused and completed states explicitly.
- [x] Implement duration selection, start, pause, resume and reset.
- [x] Calculate remaining time from elapsed time or a deadline so delayed callbacks do not accumulate drift.
- [x] Clamp remaining time to zero and trigger completion once per countdown.
- [x] Apply the agreed background, foreground and restart behavior.
- [x] Validate empty, invalid, zero and out-of-range duration inputs.
- [x] Expose consistent total-time and remaining-time values in a documented unit.

## 4. Define the animation architecture

- [x] Define a shared TypeScript props contract: `AnimationProps` carries
      `totalTimeMs`, `timeRemainingMs`, `progress` and `status`. Units and ranges are
      documented in [the authoring guide](../src/animations/README.md); the `Ms` suffix
      matches the timer engine's contract.
- [x] Decide whether animations also need playback status: **yes** — animations
      receive the timer status alongside the time values, and use it for idle visuals,
      resets and progress-driven behavior. Physics does **not** pause: simulations keep
      running while a countdown is paused, they simply stop being driven forward.
- [x] Define how animations derive normalized progress: the host computes it once
      with `toProgress` and passes it to every animation. A zero-length or invalid
      duration resolves to `1` rather than dividing by zero.
- [x] Create an animation registry: `src/animations/registry.ts` holds stable IDs,
      display names, descriptions, components and required engines, and derives the
      `AnimationId` union from its entries.
- [x] Build a host: `AnimationHost` renders the selected animation and supplies the
      common props.
- [x] Allow switching animations during a countdown: the host owns no countdown
      state, so switching mounts a different component against the same running timer.
- [x] Define reset, completion and unmount behavior: a reset returns the timer to
      `idle` and the host remounts the animation, so cleanup happens through ordinary
      effect teardown and no separate reset path is needed. `completed` draws the
      finished state.
- [x] Provide loading and fallback UI: `AnimationBoundary` catches per-animation
      render and engine-initialization failures, a `Suspense` fallback covers engines
      loaded asynchronously, and an unknown stored animation ID degrades to a message.
- [x] Document how to add an animation component: see [the authoring
      guide](../src/animations/README.md). `plain-bar` is the engine-free reference
      implementation and the simpler visual option for reduced-motion preferences.

## 5. Build the shared timer UI

- [x] Design a responsive layout with a visual stage and global timer controls:
      `TimerScreen` stacks the stage above the controls in portrait and places them
      side by side once the window is wide and landscape.
- [x] Add duration input with clear labels and validation feedback: hours, minutes
      and seconds inputs validated through `validateDurationFields`. An invalid entry
      is explained and leaves the last valid duration in place, and the inputs lock
      while a countdown is running or paused.
- [x] Display the remaining time as readable text independently of the animation:
      `TimeDisplay` renders `M:SS`, or `H:MM:SS` past an hour, rounding seconds up so
      it only reads zero at completion.
- [x] Add start, pause/resume and reset controls with appropriate enabled states:
      one primary control follows the status, and reset is disabled while idle and
      until stored state has been restored.
- [x] Add an animation selector with clear names and selection feedback:
      `AnimationSelector` lists the registry entries and marks the selected one.
      Switching leaves the countdown untouched.
- [x] Show a clear completed state and a way to run another countdown: completion
      shows **Time’s up!** with the time in the accent color and a **Start again**
      control.
- [x] Support touch, keyboard navigation, visible focus, screen readers and
      sufficient contrast: controls carry roles, labels and disabled/selected state,
      and the status line is a polite live region. Tab order and focus rings verified
      on web; screen-reader passes on each platform belong to manual verification.
- [x] Respect reduced-motion preferences and provide a simpler visual option:
      registry entries declare `reducedMotionSafe`, and a device asking for reduced
      motion gets a still animation by default, with an explanation. An explicit
      choice still wins. Verified in Chrome with reduced motion forced on.
- [x] Handle mobile safe areas, portrait/landscape layouts and narrow browser
      widths: safe-area insets are added to the screen gutter, and the layout stacks
      or splits with the window. Portrait and wide layouts verified on web; device
      safe areas belong to manual verification.

## 6. Implement the initial animations

- [x] Build the first animation using the shared contract and selected rendering
      stack: the retro snake on Skia + Reanimated. Its length is read from `progress`
      each render, and it follows a route that wanders through every cell of the
      grid exactly once, so finishing the route fills the screen. Verified on web;
      native still to check.
- [x] Build a second animation to demonstrate swapping components without changes
      to timer logic: falling gems on Three.js + React Three Fiber + `cannon-es`.
- [x] Add physics only where it contributes to the chosen visual behavior: only the
      gems simulate. The bar and the snake are drawn straight from progress.
- [x] Give each animation clear initial, in-progress and completed visuals: an empty
      bar, a resting snake and an empty box; then filling, lengthening and piling up;
      then a full bar, a snake filling the screen and a full box.
- [x] Ensure switching into an animation midway through a countdown immediately
      reflects the current progress: verified by switching to the snake on a completed
      countdown, which filled at once, and to the gems partway through, which dropped
      the gems already due.
- [x] Ensure pause, resume and reset behave consistently across both animations:
      pausing stops the snake growing and stops new gems coming due, while both keep
      rendering — gems already falling still land. Reset remounts, clearing the stage.
- [x] Check frame rate, resource cleanup and battery impact on representative
      mobile hardware: frame rate confirmed fine on an Android device, with no
      effects needing simplification. Settled gems sleep and the animation host
      unmounts on reset, so neither leaves work running. Battery draw over a long
      countdown has not been measured.

## 7. Verify the first release manually

- [ ] Run a full countdown on web, Android and iOS and confirm completion happens once.
- [ ] Check pause/resume, reset, repeated countdowns and duration boundaries.
- [ ] Switch animations while idle, running, paused and completed; confirm time remains consistent.
- [ ] Check background/foreground transitions and hidden browser tabs against the agreed behavior.
- [ ] Check rotation, resizing, keyboard use, screen-reader labels and reduced motion.
- [ ] Check loading failures and unsupported rendering paths display a usable fallback.
- [ ] Run lint and TypeScript checks and resolve outstanding issues.

## 8. Prepare deployable builds and documentation

- [ ] Configure app identity, icons, splash screen and platform settings.
- [ ] Produce and verify a production web export, including rendering assets and engine initialization.
- [ ] Configure Android and iOS release builds and verify each can be installed and launched.
- [ ] Document local setup, development commands and platform build steps in a README.
- [ ] Document timer lifecycle decisions, animation authoring instructions and known platform limitations.
- [ ] Record remaining release blockers and select hosting/distribution destinations if publication is required.

## Later enhancements

- [ ] Expand the animation library with additional 2D, 3D and physics-driven themes.
- [ ] Add duration presets and remember the preferred animation.
- [ ] Add optional sound, haptics and completion notifications if deferred from the first release.
- [ ] Add appearance customization and animation previews.

## First-release completion criteria

- A countdown can be configured, started, paused, resumed and reset on web, Android and iOS.
- At least two animations use the common props contract and can be switched without affecting the countdown.
- Shared controls and the textual time display remain usable regardless of the selected animation.
- Completion and lifecycle behavior match the documented decisions.
- Production artifacts can be generated for all three platforms, and a new animation can be added by following the authoring guide.
