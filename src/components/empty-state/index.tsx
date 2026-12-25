import { Text, TouchableOpacity, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import AppIcon from "../app-icon";
import type { IEmptyStateProps } from "./empty-state.interface";
import { emptyStateStyles } from "./empty-state.styles";

export default function EmptyState(props: IEmptyStateProps) {
  const { icon, title, description, action } = props;

  const { theme } = useUnistyles();

  return (
    <View style={emptyStateStyles.container}>
      <AppIcon icon={icon} size={28} color={theme.colors.primary} />
      <Text style={emptyStateStyles.title}>{title}</Text>
      <Text style={emptyStateStyles.description}>{description}</Text>

      {action ? (
        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.7}
          hitSlop={8}
          onPress={action.onPress}
          style={emptyStateStyles.action}
        >
          <Text style={emptyStateStyles.actionText}>{action.label}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
