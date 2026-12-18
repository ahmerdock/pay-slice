# Pay Slice

An expense manager for Android, built with Expo and React Native.

Enter a monthly income, add categories with a percentage, and see how much of the income each one gets.

## Features

- Monthly income and budget categories, each with a percentage; the split is shown as amounts and as a bar.
- Past months are saved to a history when a new month starts.
- Light, dark or system theme, saved between launches.
- A Support tab with one-time tips, and Settings with feedback, rating, sharing and contact links.
- Optional backup of the budget and past months to the user's own Google Drive (Android only), with an occasional reminder until the first backup.
- A non-blocking banner when an over-the-air update is ready.

Categories, income and history are saved on the device. They leave it only if the user connects Google Drive under Settings > Backup and taps Back up now, and then they go straight to that user's own Drive. There is no server, and the developer never receives them.

## Requirements

| Tool           | Version                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------- |
| Node.js        | 22.13 or newer on 22, or 24.3 or newer (developed on 24)                                 |
| pnpm           | 12 (pinned in `package.json`; the lockfile is `pnpm-lock.yaml`)                          |
| Android Studio | With the Android SDK and an emulator, or a physical Android device with USB debugging on |

## Run it

Requires a development build (it does not run in Expo Go).

```bash
pnpm install
npx expo run:android
```

## Checks

```bash
npx expo lint
npx tsc --noEmit
pnpm test
pnpm audit --audit-level=high
```

The same audit runs in CI (`.github/workflows/security-audit.yml`) on every push and pull request, and weekly. One build-time advisory (`picomatch`, reached only through Metro and never shipped in the app) is ignored in `pnpm-workspace.yaml` until a patched release exists.

## Builds

`eas.json` has three profiles: `development` (a dev client), `preview` (an internal build on the `preview` update channel) and `production` (auto-incremented, on the `production` channel). The EAS project id is in `app.json`. Build with `eas build --profile <name>`.

## Shipping updates over the air

JavaScript and asset changes can reach users without a store release, using EAS Update. An update only reaches builds that were made with the same `version` in `app.json` (the `appVersion` runtime policy), and only builds that include `expo-updates`. Development builds and Expo Go never receive updates.

1. Publish to the preview channel: `eas update --channel preview`.
2. Install a preview build (`eas build --profile preview`) and check the update there. When it has downloaded, a banner appears at the top with Restart and dismiss buttons.
3. Promote the same update to production: `eas update:republish --destination-channel production`. For a risky change, publish with `--rollout-percentage 10` first and widen it later with `eas update:edit`.
4. To undo a bad update, run `eas update:rollback`.

Bump `version` in `app.json` whenever a change touches native code or adds a native dependency; a JavaScript-only change needs no bump. Forgetting this lets an incompatible update reach older builds. If `eas` is not installed, run each command as `npx eas-cli@latest <command>`.

## Notes

- **Tips:** purchases need three one-time products (`tip_coffee`, `tip_lunch`, `tip_feature`) set up in Google Play Console for the package `com.ahmerdock.payslice`, and a build installed from a Play test track. Without them the tip cards stay disabled, which is expected on a local build. They live on the Support tab.
- **Google Drive backup:** sign-in works only for builds whose signing SHA-1 has an Android OAuth client in the Google Cloud project (debug, EAS and Play signing keys each need one). No client secret is used.
- See [docs/structure.md](docs/structure.md) for the project layout and patterns. The stack is Expo SDK 58, Expo Router, Unistyles and MMKV.
