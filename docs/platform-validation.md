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
