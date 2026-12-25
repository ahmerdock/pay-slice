import { Text, TouchableOpacity, View } from "react-native";
import Badge from "../badge";
import Card from "../card";
import type { ICategoryRowProps } from "./category-row.interface";
import { categoryRowStyles } from "./category-row.styles";

export default function CategoryRow(props: ICategoryRowProps) {
  const {
    label,
    percentText,
    amountText,
    onPress,
    color,
    badge,
    tone = "default",
  } = props;

  const content = (
    <Card>
      {color ? <View style={categoryRowStyles.dot(color)} /> : null}

      <View style={categoryRowStyles.textWrap}>
        <View style={categoryRowStyles.labelRow}>
          <Text style={categoryRowStyles.label(tone)}>{label}</Text>
          {badge ? <Badge label={badge} /> : null}
        </View>
        <Text style={categoryRowStyles.percent}>{percentText}</Text>
      </View>

      <Text style={categoryRowStyles.amount(tone === "warning")}>
        {amountText}
      </Text>
    </Card>
  );

  if (!onPress) {
    return content;
  }

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Edit ${label}, ${percentText}${badge ? `, ${badge}` : ""}`}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {content}
    </TouchableOpacity>
  );
}
