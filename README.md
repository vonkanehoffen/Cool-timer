# Cool Timer

An Expo countdown timer for web, Android and iOS with interchangeable animations. The repository currently contains the TypeScript starter; countdown behavior and rendering prototypes are still to be implemented.

## Development

Use Node.js 24 and npm. Install dependencies with `npm ci`.

- `npm start` starts Expo's development server.
- `npm run web` opens the web app.
- `npm run android` opens the app on a running Android emulator or connected device with Expo Go.
- `npm run ios` opens the app in an iOS simulator (macOS and Xcode required).
- `npm run typecheck` checks TypeScript.
- `npm run lint` checks lint rules.
- `npm run format:check` checks formatting; `npm run format` applies it.
- `npm run export:web` produces a production web export in `dist/`.

## Structure

- `src/app.tsx`: application entry component.
- `src/timer/`: countdown logic and persistence.
- `src/components/`: shared timer UI.
- `src/animations/`: animation contract, host and visual implementations.
- `assets/`: starter icons, to be replaced before release.

## EAS project

Linked to [@kane.clover/cool-timer](https://expo.dev/accounts/kane.clover/projects/cool-timer). The owner and project ID are stored in `app.json`. Run `eas project:info` to verify the link. Build profiles and signing credentials are not yet configured.

See [the concept](docs/concept.md) and [the todo list and agreed release behavior](docs/todo.md). The starter uses Expo's official [blank TypeScript template](https://docs.expo.dev/more/create-expo/). Native rendering compatibility and release builds have not yet been validated.
