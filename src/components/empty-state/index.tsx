import { Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import AppIcon from "../app-icon";
import { IEmptyStateProps } from "./empty-state.interface";
import { emptyStateStyles } from "./empty-state.styles";

export default function EmptyState(props: IEmptyStateProps) {
  const { icon, title, description } = props;

  const { theme } = useUnistyles();

  return (
    <View style={emptyStateStyles.container}>
      <AppIcon icon={icon} size={28} color={theme.colors.primary} />
      <Text style={emptyStateStyles.title}>{title}</Text>
      <Text style={emptyStateStyles.description}>{description}</Text>
    </View>
  );
}
