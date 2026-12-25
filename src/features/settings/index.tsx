import { Platform, Text } from "react-native";
import { router } from "expo-router";
import Cloud from "lucide-react-native/icons/cloud";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import { TabsLayout } from "@/layouts";
import { ActionCard, SegmentedControl, ShortHeading } from "@/components";
import { PAGE_TITLES, ROUTE_PATHS } from "@/constants/routes";
import {
  HELP_ROWS,
  ONLINE_LINKS,
  PRIVACY_POLICY_URL,
  THEME_OPTIONS,
} from "./settings.data";
import { settingsStyles } from "./settings.styles";
import useSettings from "./use-settings";
import { MADE_BY } from "@/constants/credits";

export default function Settings() {
  const { themeMode, appVersion, changeThemeMode, openLink, pressHelpRow } =
    useSettings();

  const isAndroid = Platform.OS === "android";

  return (
    <TabsLayout titleProps={{ title: PAGE_TITLES.SETTINGS }}>
      <ShortHeading heading="APPEARANCE" />

      <SegmentedControl
        accessibilityLabel="Theme"
        options={THEME_OPTIONS}
        value={themeMode}
        onChange={changeThemeMode}
      />

      {isAndroid || PRIVACY_POLICY_URL ? (
        <ShortHeading heading="YOUR DATA" style={settingsStyles.section} />
      ) : null}

      {isAndroid ? (
        <ActionCard
          label="Backup"
          description="Save your data to your Google Drive"
          icon={Cloud}
          showChevron
          onPress={() => router.push(ROUTE_PATHS.BACKUP)}
        />
      ) : null}

      {PRIVACY_POLICY_URL ? (
        <ActionCard
          label="Privacy policy"
          description="How Pay Slice handles your data"
          icon={ShieldCheck}
          accessibilityRole="link"
          showChevron
          onPress={() => openLink(PRIVACY_POLICY_URL)}
        />
      ) : null}

      <ShortHeading heading="HELP US IMPROVE" style={settingsStyles.section} />

      {HELP_ROWS.map((row) => (
        <ActionCard
          key={row.key}
          label={row.label}
          description={row.description}
          icon={row.icon}
          showChevron
          onPress={() => pressHelpRow(row.key)}
        />
      ))}

      <ShortHeading heading="FIND ME ONLINE" style={settingsStyles.section} />

      {ONLINE_LINKS.map((link) => (
        <ActionCard
          key={link.label}
          label={link.label}
          description={link.description}
          icon={link.icon}
          accessibilityRole="link"
          showChevron
          onPress={() => openLink(link.url)}
        />
      ))}

      <Text style={settingsStyles.footer}>
        {appVersion ? `Pay Slice v${appVersion} · ${MADE_BY}` : MADE_BY}
      </Text>
    </TabsLayout>
  );
}
