const { withMainActivity } = require("expo/config-plugins");

// expo-splash-screen registers an exit animation, which makes Android 12+ hand
// its splash over to the app and can show it twice. Clearing the listener keeps
// the system's own splash up until the first frame, at the cost of the fade.
// https://github.com/expo/expo/issues/53033
const MARKER = "clearOnExitAnimationListener";
const ANCHOR = /^([ \t]*)super\.onCreate\(.*\)[ \t]*$/m;

module.exports = function withNoSplashHandover(config) {
  return withMainActivity(config, (activityConfig) => {
    const { contents, language } = activityConfig.modResults;

    if (contents.includes(MARKER)) {
      return activityConfig;
    }

    if (language !== "kt" || !ANCHOR.test(contents)) {
      throw new Error(
        "with-no-splash-handover: super.onCreate not found in MainActivity.kt",
      );
    }

    // After super.onCreate, so it always follows the splash screen registration.
    activityConfig.modResults.contents = contents.replace(
      ANCHOR,
      (line, indent) =>
        [
          line,
          `${indent}if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.S) {`,
          `${indent}  splashScreen.${MARKER}()`,
          `${indent}}`,
        ].join("\n"),
    );

    return activityConfig;
  });
};
