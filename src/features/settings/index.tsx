import { Platform, Text } from "react-native";
import { router } from "expo-router";
import Cloud from "lucide-react-native/icons/cloud";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useUnistyles } from "react-native-unistyles";
import { TabsLayout } from "@/layouts";
import {
  ActionCard,
  AppIcon,
  SegmentedControl,
  ShortHeading,
} from "@/components";
import { PAGE_TITLES, ROUTE_PATHS } from "@/constants/routes";
import {
  HELP_ROWS,
  ONLINE_LINKS,
  PRIVACY_POLICY_URL,
  THEME_OPTIONS,
} from "./settings.data";
import { settingsStyles } from "./settings.styles";
import useSettings from "./use-settings";

export default function Settings() {
  const { theme } = useUnistyles();
  const { themeMode, appVersion, changeThemeMode, openLink, pressHelpRow } =
    useSettings();

  const isAndroid = Platform.OS === "android";

  const chevron = (
    <AppIcon icon={ChevronRight} size={20} color={theme.colors.textSecondary} />
  );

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
          trailing={chevron}
          onPress={() => router.push(ROUTE_PATHS.BACKUP)}
        />
      ) : null}

      {PRIVACY_POLICY_URL ? (
        <ActionCard
          label="Privacy policy"
          description="How Pay Slice handles your data"
          icon={ShieldCheck}
          accessibilityRole="link"
          trailing={chevron}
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
          trailing={chevron}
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
          trailing={chevron}
          onPress={() => openLink(link.url)}
        />
      ))}

      <Text style={settingsStyles.footer}>
        {appVersion
          ? `Pay Slice v${appVersion} · Made by A.Dock`
          : "Made by A.Dock"}
      </Text>
    </TabsLayout>
  );
}
