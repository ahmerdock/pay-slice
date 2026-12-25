import { View } from "react-native";
import { cardStyles } from "./card.styles";
import type { ICardProps } from "./card.interface";

export default function Card(props: ICardProps) {
  const { children, highlighted = false, stacked = false } = props;

  return (
    <View style={cardStyles.container(highlighted, stacked)}>{children}</View>
  );
}
