# Pay Slice

An expense manager for Android, built with Expo and React Native.

Enter a monthly income, add categories with a percentage, and see how much of the income each one gets. Categories and income are saved on the device. The Help Me tab offers one-time tips, and Settings has a light and dark theme switch and contact links.

## Run it

Requires a development build (it does not run in Expo Go).

```bash
pnpm install
npx expo run:android
```

Useful checks: `npx expo lint`, `npx tsc --noEmit`, `pnpm test`. The stack is Expo SDK 57, Expo Router, Unistyles and MMKV.

## Shipping updates over the air

JavaScript and asset changes can reach users without a Play Store release, using EAS Update. An update only reaches builds that were made with the same `version` in `app.json` (the `appVersion` runtime policy), and only builds that include `expo-updates`. Development builds and Expo Go never receive updates.

1. Publish to the preview channel: `eas update --channel preview`.
2. Install a preview build (`eas build --profile preview`) and check the update there. When it has downloaded, a banner appears at the top with Restart and dismiss buttons.
3. Promote the same update to production: `eas update:republish --destination-channel production`. For a risky change, publish with `--rollout-percentage 10` first and widen it later with `eas update:edit`.
4. To undo a bad update, run `eas update:rollback`.

Bump `version` in `app.json` whenever a change touches native code or adds a native dependency; a JavaScript-only change needs no bump. Forgetting this lets an incompatible update reach older builds. If `eas` is not installed, run each command as `npx eas-cli@latest <command>`.

## Notes

- **Help Me tips:** Purchases need three one-time products (`tip_coffee`, `tip_lunch`, `tip_feature`) set up in Google Play Console for the package `com.ahmerdock.payslice`, and a build installed from a Play test track. Without them the tip cards stay disabled, which is expected on a local build.
- **EAS:** The project is linked to EAS (the project id is in `app.json`). `eas.json` has `development`, `preview` and `production` build profiles; `preview` and `production` each point at an update channel of the same name.
- See [docs/structure.md](docs/structure.md) for the project layout and patterns.
