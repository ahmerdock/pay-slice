import { Pressable, Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import AppIcon from "../app-icon";
import { ITabItemProps } from "./tab-item.interface";
import { tabItemStyles } from "./tab-item.styles";

export default function TabItem(props: ITabItemProps) {
  const { icon, label, isFocused, onPress } = props;

  const { theme } = useUnistyles();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      android_ripple={{ color: "transparent" }}
      style={tabItemStyles.container}
    >
      <AppIcon
        icon={icon}
        size={20}
        color={isFocused ? theme.colors.onPill : theme.colors.textSecondary}
      />
      {/* Only the focused tab shows its label, so an inactive icon stays centered.
          This is a plain View and Text on purpose: a Reanimated view here lost
          its state on the first touch after the app resumed, and the label
          disappeared. The pill still slides. */}
      {isFocused ? (
        <View style={tabItemStyles.labelWrapper}>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={tabItemStyles.text}
          >
            {label}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
