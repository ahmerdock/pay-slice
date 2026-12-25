# Pay Slice: project structure and patterns

This document explains how the project is laid out and the patterns to follow when adding code. Read it before adding a screen, component or icon.

## Overview

Pay Slice is an Expo (SDK 58) React Native expense manager, built for Android first. iOS config is kept so a later iOS release needs minimal work; web is not supported.

| Concern             | Choice                                                                                                          |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| Navigation          | Expo Router (file-based), bottom tabs with a custom tab bar                                                     |
| Styling and theming | `react-native-unistyles` (light and dark themes)                                                                |
| Persisted data      | `react-native-mmkv` (the chosen theme, the Budget screen's income and categories, and the saved past months)    |
| Icons               | `lucide-react-native`, plus two local brand logos                                                               |
| Fonts               | DM Sans (400, 500 and 700) for all text, via `@expo-google-fonts`                                               |
| In-app purchases    | `expo-iap` (one-time tips on the Support tab)                                                                   |
| Toasts              | `react-native-toast-message`                                                                                    |
| Over-the-air update | `expo-updates` (EAS Update), with a banner when a downloaded update is waiting                                  |
| Backup              | Optional and manual, to the user's own Google Drive (`react-native-nitro-google-signin` and the Drive REST API) |
| Gestures            | `react-native-gesture-handler`                                                                                  |
| Animation           | `react-native-reanimated` (tab pill, switch, category row layout transitions)                                   |
| Clipboard           | `expo-clipboard` (copies the feedback email when no mail app exists)                                            |
| Haptics             | `expo-haptics` through `utils/haptics.ts` (taps use `impactAsync`, which needs `VIBRATE` on Android)            |
| Tests               | Jest with the `jest-expo` preset                                                                                |

Native modules (MMKV, Unistyles, `expo-iap`) mean the app needs a development build. It does not run in Expo Go: `npx expo run:android`.

## Top-level layout

```
pay-slice/
├── README.md             Quick start and setup notes
├── AGENTS.md             Instructions for coding agents (Expo, commands, rules)
├── app.json              Expo config (name, package, plugins)
├── eas.json              EAS build profiles; `preview` and `production` set an update channel
├── package.json          Dependencies, scripts and the Jest config
├── babel.config.js       Babel preset plus the Unistyles plugin (root: "src")
├── tsconfig.json         TypeScript config and the "@/..." path aliases
├── eslint.config.js      Lint config (`npx expo lint`)
├── pnpm-workspace.yaml   pnpm settings (allowed build scripts)
├── assets/               App icon, splash and adaptive icon layers
├── plugins/              Local Expo config plugins (Gradle memory, Android splash)
├── docs/                 Project documentation (this folder)
├── .github/, .husky/     Security audit workflow and the pre-commit hook
├── .claude/, .vscode/    Editor and Claude Code settings (not app code)
└── src/                  All application code
```

`ios/`, `android/` and `.expo/` are generated and git-ignored. Never edit them by hand; native settings go in `app.json` or config plugins.

## `src/` layout

```
src/
├── app/            Routes only (Expo Router). Thin files.
├── features/       One folder per screen: the screen's UI, logic, data
├── layouts/        RootLayout (app shell), TabsLayout (tab pages) and DetailLayout (pushed pages with a back button)
├── components/     Reusable UI components, plus a barrel (index.ts)
├── lib/            Non-UI app logic that is not a screen (app-update, google-drive, restore-signal, storage)
├── assets/icon/    Our own SVG icon components (GitHub, LinkedIn)
├── constants/      Route names, page titles, layout numbers and the tab bar style (`getTabBarStyle`)
├── utils/          Small shared helpers (number formatting and input cleaning, percentages, haptics, toasts)
└── theme/          Unistyles setup: themes, fonts, saved-theme loading
```

### `app/` (routes)

Every file here is a route. Keep them thin: a route file only renders the matching feature. The Budget tab is the one that joins two: it places `backup-prompt` over `home`, because `home` never imports from it.

```
app/
├── _layout.tsx          Theme import, then renders layouts/root (RootLayout); re-exports expo-router's `ErrorBoundary` so a render error shows a retry screen instead of crashing
├── history.tsx          Past months page (pushed from the Budget tab, no tab bar) -> features/history
├── backup.tsx           Google Drive backup page (pushed from Settings, Android only) -> features/backup
└── (tabs)/
    ├── _layout.tsx      `TabsNavigator`: tabs navigator using the custom tab bar
    ├── index.tsx        Budget tab      -> features/home (income and category split)
    ├── support.tsx      Support tab     -> features/support
    └── settings.tsx     Settings tab    -> features/settings
```

### `features/` (screens)

A feature folder holds everything for one screen:

| File                     | Purpose                                     |
| ------------------------ | ------------------------------------------- |
| `index.tsx`              | The screen component (markup only)          |
| `use-<feature>.ts`       | The screen's logic and state, as a hook     |
| `<feature>.interface.ts` | Every shared type: props, hook return, data |
| `<feature>.data.ts`      | Static data (lists, labels, product IDs)    |
| `<feature>.utils.ts`     | Pure helper functions                       |
| `<feature>.storage.ts`   | The feature's MMKV reads and writes         |
| `<feature>.styles.ts`    | Unistyles styles                            |

Create only the files a feature needs. Examples:

- `home/`: the expense manager. `use-home.ts` holds the state (income, categories, sheet) and saves inside its handlers, `home.storage.ts` reads and writes the budget in MMKV, `home.utils.ts` has the pure maths (`computeBreakdown`, `parseStoredBudget`), `home.data.ts` the storage key, `home.styles.ts` and `home.interface.ts`.
- `settings/`: `index.tsx`, `use-settings.ts` (System, Light or Dark mode, feedback email/form, rate and share, app version), `settings.interface.ts`, `settings.data.ts` (theme options, feedback email and form URL, Play Store links, social links), `settings.styles.ts`, `settings.storage.ts` (the saved theme mode), `settings.utils.ts` (`getPhoneModel`, the phone model added to the feedback email). Toasts come from `utils/toast.ts`.
- `history/`: the read-only Past months page. `history.utils.ts` has the pure rules (`getMonthKey`, `createSnapshot`, `rollOver`, `parseStoredHistory`, `toMonthCardRows`, with `history.utils.test.ts`), `history.storage.ts` reads and writes MMKV and runs `runMonthRollover`, `use-history.ts` holds which month is open, plus `history.data.ts` and `history.interface.ts`. It imports the budget types and maths from `features/home`; `home` never imports from `history`.
- `backup/`: the optional Google Drive backup page. `backup.utils.ts` has the pure rules (`createBackupFromStored`, `parseBackup`, `getErrorMessage`, with `backup.utils.test.ts`), `backup.storage.ts` reads and replaces the MMKV data, `backup.service.ts` finds, uploads and deletes the Drive file, and `backup.store.ts` keeps the connection and the running task outside React so they survive leaving the page, and `backup.actions.ts` holds the flows and their confirmations, and `use-backup.ts` gives the page its state and actions. `home` and `history` never import from it. It calls `stopPrompt` from `backup-prompt` after a backup or restore.
- `backup-prompt/`: the popup that suggests a backup. `backup-prompt.utils.ts` decides when it shows (`decidePrompt`, with `backup-prompt.utils.test.ts`), `backup-prompt.storage.ts` keeps the counter in MMKV, `backup-prompt.launch.ts` runs it once per launch (with `backup-prompt.launch.test.ts`), `use-backup-prompt.ts` connects it to the screen, and the wording is in `backup-prompt.data.ts`.
- `support/`: `index.tsx`, `use-support.ts` (store connection, purchases, the success and error toasts, `isStoreChecked` for when a tip without a price shows "Unavailable", and `isStoreUnavailable` for when no tip could be loaded), `support.data.ts` (tip tiers), `support.interface.ts`, `support.utils.ts` (product-ID and purchase-error helpers, plus the `showThanks` and `showPending` toasts, built on `utils/toast.ts`, with `support.utils.test.ts`). It has `support.styles.ts` for its own text, and borrows `actionCardStyles` from the barrel for the price.

### `components/` (reusable UI)

Each component gets its own folder, named in kebab-case, with the same anatomy:

```
components/card/
├── index.tsx            The component (default export)
├── card.interface.ts    Props types
└── card.styles.ts       Styles (exported as cardStyles)
```

Add `use-<name>.ts` when the component has logic (state, animation, handlers) and `<name>.utils.ts` or `<name>.data.ts` for helpers and static data. Current components:

- `custom-switch/`: animation and toggle logic live in `use-custom-switch.ts`; the thumb travel distance is in `custom-switch.data.ts`.
- `custom-tab-bar/`: `use-custom-tab-bar.ts` (pill animation, press handling) and `custom-tab-bar.data.ts` (the tab list: icon and label per route).
- `tab-item/`: a single tab: the icon, plus the label when it is focused. The pill slides with React Native's own `Animated` (native driver), and the tab label is a plain `View` and `Text` shown only on the focused tab. Reanimated is deliberately not used here: its shared values and animated views were reset when the app resumed (after backgrounding or a purchase sheet), which left the pill on the wrong tab and hid the label.
- `app-icon/`: renders any Lucide-style icon at a given size and color. It owns `IBrandIconProps` and `IAppIcon` in `app-icon.interface.ts`, and the stroke width is in `app-icon.data.ts`.
- `bottom-sheet/`: the shared sheet behind `category-sheet/` and `prompt-sheet/`: the `Modal`, backdrop, handle, title and keyboard handling.
- `badge/`: the small outlined tag ("Savings") on category rows and month cards.
- `action-card/`, `card/`, `empty-state/`, `screen-title/`, `short-heading/`, `segmented-control/`: small building blocks. `card/` and `action-card/` take `highlighted` (primary border, used on the middle Support tier), and `action-card/` takes `showChevron` for a card that opens something else.
- `month-card/`: one past month on the Past months page: month, income, saved amount, a compact allocation bar, and a category breakdown that opens on tap.
- `allocation-bar/`, `category-row/`, `category-sheet/`: the Home screen pieces. `allocation-bar/` has a `compact` mode (thinner, no caption) used inside month cards; `card/` has a `stacked` mode for top-to-bottom content. `category-sheet/` is a `BottomSheet` with a label and a percentage field, used for both adding and editing, and has a "Counts as savings" switch; `use-category-sheet.ts` holds its form state, the 100% limit message and the ref that moves focus from the label field to the percentage field.
- `app-toast/`: the themed toast host (`AppToast`, mounted once in `RootLayout`), a card on the theme's colours with a coloured left stripe per type (`app-toast.utils.ts`: success uses `primary`, error `danger`, info `warning`). Messages are still sent through `utils/toast.ts`.
- `prompt-sheet/`: a `BottomSheet` with a title, text, an action, "Not now" and an optional "Don't ask again". Presentational.
- `empty-state/` takes an optional `action`, a link under its description.
- `update-banner/`: the "Update ready" card shown at the top of the screen. It is presentational (props: `visible`, `onRestart`, `onDismiss`; `use-update-banner.ts` announces it to screen readers), mounted once in `RootLayout`, and its wrapper uses `pointerEvents="box-none"` so only the card captures touches. It is not a `Modal`.
- Components never import from `features/`. They import each other by relative path, not through the barrel.

`components/index.ts` is the barrel. Every component is exported from it.

### `layouts/`

Each layout is a folder with the same anatomy as a component and is exported from `layouts/index.ts`.

- `root/` (`RootLayout`): the app shell rendered by `app/_layout.tsx`. It loads fonts, keeps the splash screen up until they are ready, and renders the gesture root, safe area provider, status bar, stack and toast host. Its logic is in `use-root-layout.ts`.
- `detail/` (`DetailLayout`): safe area, a Back button, the page title and a scrolling body, for pages opened from a tab. It has no tab bar, so it does not use `useBottomTabBarHeight`.
- `tabs/` (`TabsLayout`): safe area, the page title (`ScreenTitle`), a scrolling body, and padding so content clears the floating tab bar. Every tab screen renders inside it and passes its title as `titleProps`.

### `assets/icon/` (our own icons)

Lucide 1.x no longer includes brand logos, so `github.tsx` and `linkedin.tsx` are small outlined SVG components built with `react-native-svg`. They are exported from `index.ts`, import their prop type (`IBrandIconProps`) from `@/components/app-icon/app-icon.interface`, and take `size`, `color` and `strokeWidth` like Lucide icons. Add any other custom icon here.

### `lib/app-update/` (the update banner's logic)

Non-UI logic that is not a screen. `use-app-update.ts` reads `useUpdates` from `expo-updates` and returns whether the banner is visible plus the Restart and Dismiss handlers; `app-update.utils.ts` has the pure visibility rule (`shouldShowUpdateBanner`, with `app-update.utils.test.ts`, kept free of `expo-updates` so Jest never loads the native module); `app-update.storage.ts` keeps the last dismissed update id in MMKV; plus `app-update.data.ts` and `app-update.interface.ts`. It runs no check of its own (see "App updates" below). `RootLayout` calls the hook and passes the result to `UpdateBanner`.

### `lib/google-drive/`, `lib/restore-signal/` and `lib/storage/`

`google-drive.ts` is a small Drive REST client (find, save, read, delete) limited to the app's hidden folder, and `google-auth.ts` signs in and provides the access token. `google-auth.ios.ts` is a stub: the library is excluded from iOS builds in `package.json` (`expo.autolinking`), so its config plugin, which fails without iOS or Firebase settings, must not be added to `app.json`. The web client ID is an identifier, not a secret.

`restore-signal/` tells the Budget tab that its saved data was replaced, so it remounts and reads it again.

`storage/` holds the one MMKV instance (`mmkvStorage`). MMKV throws when a write fails, so everyday saves go through `trySet` (`try-set.ts`), which returns false instead. Only `*.storage.ts` files and `theme/unistyles.ts` (the saved theme, needed before the first render) use it.

### `utils/`

Small helpers shared by features and components. The number helpers are pure; `haptics.ts` and `toast.ts` wrap a device or UI call.

- `haptics.ts`: `tapHaptic`, `successHaptic`, `warningHaptic`. Taps use `impactAsync`, which works when the phone's touch feedback setting is off; on Android, success and warning use `performAndroidHapticsAsync`. Errors are swallowed.
- `toast.ts`: `showError`, `showSuccess`, `showInfo`. Each shows a toast and also announces it to screen readers, so any new message should go through it rather than calling `Toast.show` directly.
- `format.ts`: `formatAmount` (thousands separators, up to 2 decimals, no currency symbol) and `formatPercent`.
- `percent.ts`: `toBasisPoints`, `FULL_BASIS_POINTS` and `getRemainingPercent`, so percentages are always compared in hundredths of a percent.
- `is-record.ts` and `is-count.ts`: `isRecord` and `isCount`, the checks used when reading parsed JSON.
- `number-input.ts`: `sanitizeDecimalInput`, which cleans a typed number (digits and one decimal point, a comma counts as the point, at most 2 decimals), and `parsePositiveNumber`, which returns the number or 0 for empty, invalid or non-positive text.

### Hard-coded colours (intentional)

Theme colours come from the theme everywhere except two kinds of place: the dimmed backdrop behind the bottom sheets in `bottom-sheet.styles.ts` (`rgba(0, 0, 0, 0.5)`, the same on both themes), and the default `color` of the GitHub and LinkedIn icons (`#000000`, a fallback prop value).

## Android manifest hardening

`app.json` sets `android.allowBackup` to `false`, so Android's automatic backup never copies the app's storage (the saved budget and theme). The optional Google Drive backup is separate and runs only when the user asks. It also lists `blockedPermissions` for `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` and `SYSTEM_ALERT_WINDOW`, which the Expo template adds but this app never uses. `VIBRATE` is allowed, for tap feedback. These take effect on the next native build.

## App icon and splash

The icon is an emerald coin cut into pie slices, with one amber slice pulled out. The files are in `assets/`, and `app.json` points at them:

- `images/icon.png`: the main icon (the coin, about 60% of the width, on a full-bleed `#0D0C0C` square).
- `images/android-icon-foreground.png`, `android-icon-background.png` (solid `#0D0C0C`) and `android-icon-monochrome.png`: the Android adaptive icon. The coin, including the pulled-out slice, sits inside Android's 66dp safe circle (within 0.29 of the canvas width from the centre). Launchers keep only the monochrome layer's transparency and tint it one colour, so its rim and amber slice are opaque and the three green slices are see-through tones.
- `images/splash-icon.png`: the splash image (the coin, about 78% of the width, on a transparent background), shown on `#FDFDFD` in light mode and `#0D0C0C` in dark mode.
- `expo.icon/`: the iOS icon (`Assets/coin.png` is its layer, named in `icon.json`).

All are 1024×1024 PNGs. The master art is not kept in the repo, so to change the icon, replace these files directly. The foreground, splash and iOS layer need a transparent background, and the generated `android/` and `ios/` folders keep their own copies of the icons, so run `npx expo prebuild` for the platform after changing them.

## Theme

`theme/unistyles.ts` builds the light and dark themes from `theme/colors.ts` (the colour tokens, kept free of native modules so Jest can test them), loads the saved theme from MMKV and registers them with Unistyles. `theme/appearance.ts` holds the pure parts: `ThemeMode`, `parseThemeMode` and `applyThemeMode`. `appearance.test.ts` and `contrast.test.ts` cover them; the contrast test keeps text at 4.5:1 and toast stripes and category colours at 3:1 in both themes.

- Fonts: one family, DM Sans, as `theme.typography.body.regular | medium | bold`. Use bold for titles and small section labels, medium for amounts and emphasis, regular for body text. DM Sans has proportional digits and no tabular-figure feature, so amounts do not line up digit for digit; if that is ever needed, Inter has `tnum`.
- Theme colors beyond the basics: `onPrimary` (text and icons on the primary color), `pill`, `pillEnd` and `onPill` (the tab bar pill gradient and the near-white text, icons and switch thumb on it, identical in both themes so the label stays at 5.4:1 or better), `border` (the 1px hairline on cards, inputs and the tab bar), `track` (muted switch track and sheet handle), `warning` (over-100% messages), `danger` (the Delete button) and `categoryPalette` (six colours; each category stores a `colorIndex` chosen when it is created, the lowest one not in use, and wraps past six. Older saves without one fall back to their list position). Add new colors to both themes.
- Theme mode is System, Light or Dark (`ThemeMode`), stored under `THEME_STORAGE_KEY` (both in `theme/appearance.ts`). System uses Unistyles adaptive themes; a legacy stored `light` or `dark` stays valid. The Settings tab sets it with `SegmentedControl`.

## App updates

- Updates are over-the-air through EAS Update. `app.json` sets the update URL and the `appVersion` runtime policy, so an update only reaches builds with the same `version`. Bump `version` for any native change (see the README for the release flow).
- `expo-updates` checks for an update once, on cold launch, and downloads it in the background. The app adds no check of its own and does not re-check when it returns from the background.
- When a download finishes, a banner shows at the top with Restart and dismiss. It never blocks the app: no modal, no backdrop. Restart reloads into the new bundle. Dismiss hides the banner; the update still applies on the next cold start.
- A dismissal is remembered per update id in MMKV (`dismissed_update_id`), so the same update does not nag again, and a newer one shows the banner. An update with no id (a rollback) is dismissed for the session only.
- Nothing shows an error. Failed checks, downloads and restarts leave the app as it was, and the banner never appears when updates are disabled (development builds, Expo Go).

## Support tips

- Three one-time products with the IDs `tip_coffee`, `tip_lunch` and `tip_feature` (see `support.data.ts`). They must exist in Google Play Console for the package `com.ahmerdock.payslice`.

## Budget screen (Home) behaviour

The tab is called Budget (`PAGE_TITLES.HOME`), and its code lives in `features/home`.

- One monthly income field (no currency symbol; any number works). It shows raw digits while focused and thousands separators when not.
- Categories (label and percentage) start empty, and the "Unallocated" row still shows (100% of the income) so the screen is never blank. Each row shows its percentage and its amount, and the amounts update live as the income changes. There is no calculate button.
- Tapping a row opens the sheet to edit it, with a Delete button (asks to confirm). The sheet prefills the percentage with whatever is still unallocated. Save and Delete do nothing once the sheet is closing, so a quick double-tap cannot add a category twice.
- The total cannot be raised past 100%: the sheet disables Save and says what is available (`getLimitMessage` in `category-sheet.utils.ts`, with tests), and "Add category" at 100% shows a toast instead of the form. Saving never blocks a category that did not grow, so a budget already over 100% (saved by an older version, or restored) can be renamed or lowered. Such a budget always loads in full and shows the "Over by" row in the warning color.
- Under 100%, the "Unallocated" row shows the rest. Amounts are computed in whole cents and percentages in hundredths of a percent, and the unallocated amount is income minus the rounded rows, so the rows add up. At exactly 100% the row is hidden, so a cent or so of rounding difference can go unshown.
- Income and categories are saved to MMKV under one key (`pay_slice_budget`) on every change, and read synchronously on start. Broken or missing data falls back to an empty budget.

## Past months (history) behaviour

- When the app opens, and again whenever it returns to the foreground, `runMonthRollover` compares the current calendar month (phone time) with the month stored as `lastMonth`. If a new month has started, the Budget as it was (income, categories, amounts) is saved as a snapshot for `lastMonth`, then `lastMonth` moves to the current month.
- Only the last active month is saved, even if several months passed. A month with no income entered or no categories is not saved. A clock set earlier than `lastMonth` changes nothing. The first open after this feature shipped saves nothing, so users start with an empty history.
- The Budget itself carries on unchanged into the new month: same categories and percentages, same income (editable).
- A snapshot keeps its own copy of the categories and amounts, so later edits never change history. History keeps the 36 most recent months, newest first, under one MMKV key (`pay_slice_history`, holding `lastMonth` and `months`). Broken data falls back to empty history.
- "Saved" is the amount of the category marked "Counts as savings" (an `isSavings` flag on the category). Only one category can have it: turning it on for one turns it off on the rest. A month with no such category shows no saved figure.
- The "Past months" row at the bottom of the Budget tab opens the history page. Tapping a month opens its breakdown; one month is open at a time. Past months cannot be edited, and there is no export or clear button yet.

## Backup behaviour

- Optional and manual. Nothing asks the user to sign in unless they open Settings > Backup and tap Connect.
- One JSON file (`version`, `savedAt`, `budget`, `history`) in the hidden `appDataFolder`, with the `drive.appdata` scope only. No server is involved. Theme and tips are not included.
- The phone counts as connected only after reading Drive works. It remembers the email and the backup it last made or restored (`pay_slice_backup`).
- A backup is built from the raw stored data. If any of it cannot be read in full, nothing is uploaded. Damage found at startup (`guardDamagedData`, before the month rollover can rewrite it) also makes the next backup ask before replacing the one in Drive. Backing up with no data is refused. If Drive holds a backup this phone did not make or restore last, it asks before replacing it, and it never replaces one from a newer app version.
- Restore checks the whole file first. `parseBackup` accepts it only if the stored-data parsers drop and change nothing, so a damaged file is rejected instead of wiping data. It then asks, replaces budget and history together, runs the month rollover and remounts the Budget tab.
- Disconnect signs out and leaves the backup in Drive. Access is never revoked, because that could make Google delete the hidden folder.
- To change the backup's shape, raise `BACKUP_VERSION` and keep reading the older versions.

## Backup prompt behaviour

- Android only, on the Budget tab, about a second after a fresh launch. Coming back from the background is not a launch.
- Shown on the first launch with something worth saving, then every 10 launches, three times in all. The second and third have "Don't ask again". It counts as shown when it appears.
- Never shown once a backup exists, and stopped for good by the first backup or restore, even if the user disconnects or deletes it later. Connecting to a Drive that already has a backup stops it too.
- Leaving the tab or the app before it appears ends that launch without it. Skipped, without losing its turn, when an update is pending or the category sheet or keyboard is open.
- The counter (`pay_slice_backup_prompt`) stays on the phone and is not linked to `expo-insights`.
- The empty Budget screen links to the Backup page ("Have a backup? Restore it"), for people on a new phone, who never see the prompt.

## Tests

Jest with the `jest-expo` preset (`pnpm test`). Covered: the money maths (`home.utils.test.ts`), the sheet limit (`category-sheet.utils.test.ts`), the number helpers (`utils/format.test.ts`, `utils/number-input.test.ts`, `utils/percent.test.ts`), the parsed-JSON check (`utils/is-record.test.ts`, `utils/is-count.test.ts`), failed saves (`try-set.test.ts`), the purchase helpers (`support.utils.test.ts`) the history rules (`history.utils.test.ts`), the backup rules (`backup.utils.test.ts`), the backup prompt (`backup-prompt.utils.test.ts`, `backup-prompt.launch.test.ts`, `backup-prompt.storage.test.ts`), the backup flows, storage and startup guard (`backup.actions.test.ts`, `backup.storage.test.ts`, `backup.store.test.ts`), the Drive client, sign-in and helpers (`google-drive.test.ts`, `google-auth.test.ts`, `google-drive.utils.test.ts`) and the update banner's visibility rule (`app-update.utils.test.ts`). The screen hooks (`use-home`, `use-support`, `use-app-update`), the update banner and the category sheet component are not unit-tested yet. Test files that import `support.data` must mock it, because its Lucide icon imports do not load under Jest.
