const { withGradleProperties } = require("expo/config-plugins");

// The generated default (2 GB heap, 512 MB metaspace) runs out of metaspace in a
// release build on SDK 58, which fails several native modules at once.
const KEY = "org.gradle.jvmargs";
const VALUE = "-Xmx4g -XX:MaxMetaspaceSize=1536m";

module.exports = function withGradleJvmArgs(config) {
  return withGradleProperties(config, (gradleConfig) => {
    gradleConfig.modResults = [
      ...gradleConfig.modResults.filter(
        (item) => !(item.type === "property" && item.key === KEY),
      ),
      { type: "property", key: KEY, value: VALUE },
    ];

    return gradleConfig;
  });
};
