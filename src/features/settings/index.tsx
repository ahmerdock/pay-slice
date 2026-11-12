import { Text } from "react-native";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useUnistyles } from "react-native-unistyles";
import { TabsLayout } from "@/layouts";
import {
  ActionCard,
  AppIcon,
  SegmentedControl,
  ShortHeading,
} from "@/components";
import { PAGE_TITLES } from "@/constants/routes";
import { HELP_ROWS, ONLINE_LINKS, THEME_OPTIONS } from "./settings.data";
import { settingsStyles } from "./settings.styles";
import useSettings from "./use-settings";

export default function Settings() {
  const { theme } = useUnistyles();
  const { themeMode, appVersion, changeThemeMode, openLink, pressHelpRow } =
    useSettings();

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
          ? `Pay Slice v${appVersion} · Made by Ahmer`
          : "Made by Ahmer"}
      </Text>
    </TabsLayout>
  );
}
