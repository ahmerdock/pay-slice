import { Text, TouchableOpacity, View } from "react-native";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useUnistyles } from "react-native-unistyles";
import AppIcon from "../app-icon";
import Card from "../card";
import type { IActionCardProps } from "./action-card.interface";
import { actionCardStyles } from "./action-card.styles";

export default function ActionCard(props: IActionCardProps) {
  const {
    label,
    description,
    icon,
    onPress,
    disabled = false,
    trailing,
    showChevron = false,
    accessibilityRole = "button",
    highlighted,
    singleLineLabel = false,
  } = props;

  const { theme } = useUnistyles();

  const content = (
    <Card highlighted={highlighted}>
      <View style={actionCardStyles.iconWrap}>
        <AppIcon icon={icon} size={20} color={theme.colors.primary} />
      </View>

      <View style={actionCardStyles.textWrap}>
        <Text
          numberOfLines={singleLineLabel ? 1 : undefined}
          ellipsizeMode="tail"
          style={actionCardStyles.label}
        >
          {label}
        </Text>
        <Text style={actionCardStyles.description}>{description}</Text>
      </View>

      {trailing ? (
        <View style={actionCardStyles.trailingWrap}>{trailing}</View>
      ) : null}

      {showChevron ? (
        <View style={actionCardStyles.trailingWrap}>
          <AppIcon
            icon={ChevronRight}
            size={20}
            color={theme.colors.textSecondary}
          />
        </View>
      ) : null}
    </Card>
  );

  if (!onPress) {
    return content;
  }

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled }}
      style={disabled && actionCardStyles.disabled}
    >
      {content}
    </TouchableOpacity>
  );
}
