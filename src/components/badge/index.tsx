import { Text } from "react-native";
import type { IBadgeProps } from "./badge.interface";
import { badgeStyles } from "./badge.styles";

export default function Badge(props: IBadgeProps) {
  const { label } = props;

  return <Text style={badgeStyles.badge}>{label}</Text>;
}
