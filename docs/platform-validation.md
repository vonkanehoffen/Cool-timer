# Platform validation

## Starter — 2026-09-13

Expo SDK 57 starter, displaying the centered “Cool Timer” label:

| Platform | Environment                                    | Result                                                      |
| -------- | ---------------------------------------------- | ----------------------------------------------------------- |
| Web      | Chromium, `http://localhost:8081`              | Label rendered; browser error collector reported no errors. |
| Android  | Pixel 8a API 36 emulator, Expo Go SDK 57       | Label rendered after dismissing the development menu.       |
| iOS      | iPhone 16e simulator, iOS 26.2, Expo Go SDK 57 | Label rendered at `exp://localhost:8081`.                   |

No custom development-client build was required for the starter. This does not validate Skia, Reanimated, Three.js, React Three Fiber or Rapier; those remain separate prototype tasks.

### Local startup

Run `npx expo start --localhost --go` and use its Android/iOS shortcuts or open the web URL. The Android emulator needs a Metro port mapping (`adb -s emulator-5554 reverse tcp:8081 tcp:8081`) if Expo has not set it up.

The user subsequently started Expo manually from Warp and confirmed that both Expo Go clients connect normally without workarounds. The earlier agent-launched session had an iOS connection failure; its cause is unconfirmed and may have been specific to the agent launch environment. No hostname workaround is required for normal development.

The verification server used `CI=1` for noninteractive startup, which disables file watching. For development, start without `CI=1` to enable reloads.

## Rapier — 2026-09-14

Evaluated `@dimforge/rapier2d-compat` and `@dimforge/rapier3d-compat` 0.20.0 with a smoke probe that initialized each engine, created a dynamic ball at y=5 and stepped its world under gravity.

| Platform          | Result                                                                        |
| ----------------- | ----------------------------------------------------------------------------- |
| Web               | Passed. Both engines initialized and each ball fell to y=3.76 after 30 steps. |
| Android / Expo Go | Failed during initialization: `Property 'WebAssembly' doesn't exist`.         |
| iOS / Expo Go     | Failed during initialization: `Property 'WebAssembly' doesn't exist`.         |

The `-compat` builds inline their WASM binaries as base64 to improve bundler support, but still require the host JavaScript runtime to implement WebAssembly. They are therefore unsuitable for this app's shared Expo Go/Hermes path and were removed after evaluation. A custom native WebAssembly integration would require a development build and adds complexity that is not justified for the first release.

## cannon-es — 2026-09-14

Installed `cannon-es` 0.20.0 and added a smoke probe that creates a 3D world, drops a dynamic sphere from y=5 onto a static floor, steps the simulation for three seconds and verifies that the sphere settles at y=0.50.

| Platform          | Result                                                      |
| ----------------- | ----------------------------------------------------------- |
| Web               | Passed in Chromium; the sphere settled at y=0.50.           |
| Android / Expo Go | Passed on the Pixel 8a API 36 emulator under Hermes.        |
| iOS / Expo Go     | Passed on the iPhone 16e / iOS 26.2 simulator under Hermes. |

`cannon-es` is pure JavaScript, needs no asynchronous initialization and runs in the existing Expo Go setup. It is the selected physics engine for the 3D falling-gemstones animation.

## Selected rendering stacks

| Animation            | Rendering stack              | Physics                                   |
| -------------------- | ---------------------------- | ----------------------------------------- |
| 2D retro snake       | Skia + Reanimated            | None; derive the fill path from progress. |
| 3D falling gemstones | Three.js + React Three Fiber | `cannon-es`                               |

These stacks share the same web, Android and iOS application code. Skia's web build requires the existing CanvasKit setup. React Three Fiber uses WebGL in browsers and `expo-gl` on native. The iOS Simulator can leave the native Three.js canvas blank even while its GL context and render loop are active, so final visual validation must include Android and a physical iPhone.
