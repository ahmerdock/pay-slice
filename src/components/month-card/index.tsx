import { Pressable, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import { useUnistyles } from "react-native-unistyles";
import AllocationBar from "../allocation-bar";
import AppIcon from "../app-icon";
import Card from "../card";
import { IMonthCardProps } from "./month-card.interface";
import { monthCardStyles } from "./month-card.styles";

export default function MonthCard(props: IMonthCardProps) {
  const {
    monthLabel,
    incomeText,
    savedText,
    overText,
    segments,
    totalPercent,
    remainingPercent,
    rows,
    expanded,
    onToggle,
  } = props;

  const { theme } = useUnistyles();

  const summary = savedText
    ? `${monthLabel}, income ${incomeText}, saved ${savedText}`
    : `${monthLabel}, income ${incomeText}`;
  const accessibilitySummary = overText ? `${summary}, ${overText}` : summary;

  return (
    <Animated.View layout={LinearTransition}>
      <Card stacked>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilitySummary}
          accessibilityHint={
            expanded
              ? "Hides the category breakdown"
              : "Shows the category breakdown"
          }
          accessibilityState={{ expanded }}
          onPress={onToggle}
          style={monthCardStyles.header}
        >
          <View style={monthCardStyles.headerText}>
            <Text style={monthCardStyles.month}>{monthLabel}</Text>
            <Text style={monthCardStyles.income}>Income {incomeText}</Text>
            {overText ? (
              <Text style={monthCardStyles.over}>{overText}</Text>
            ) : null}
          </View>

          {savedText ? (
            <View style={monthCardStyles.saved}>
              <Text style={monthCardStyles.savedAmount}>{savedText}</Text>
              <Text style={monthCardStyles.savedCaption}>saved</Text>
            </View>
          ) : null}

          <AppIcon
            icon={expanded ? ChevronUp : ChevronDown}
            size={20}
            color={theme.colors.textSecondary}
          />
        </Pressable>

        <View style={monthCardStyles.bar}>
          <AllocationBar
            compact
            segments={segments}
            totalPercent={totalPercent}
            remainingPercent={remainingPercent}
          />
        </View>

        {expanded ? (
          <Animated.View
            entering={FadeIn}
            exiting={FadeOut}
            style={monthCardStyles.details}
          >
            {rows.map((row) => {
              const tone = row.tone ?? "default";

              return (
                <View key={row.id} style={monthCardStyles.row}>
                  {row.color ? (
                    <View style={monthCardStyles.dot(row.color)} />
                  ) : (
                    <View style={monthCardStyles.dotSpacer} />
                  )}

                  <View style={monthCardStyles.rowText}>
                    <Text
                      numberOfLines={1}
                      style={monthCardStyles.rowLabel(tone)}
                    >
                      {row.label}
                    </Text>
                    {row.isSavings ? (
                      <Text style={monthCardStyles.badge}>Savings</Text>
                    ) : null}
                  </View>

                  <Text style={monthCardStyles.percent}>{row.percentText}</Text>
                  <Text style={monthCardStyles.amount(tone)}>
                    {row.amountText}
                  </Text>
                </View>
              );
            })}
          </Animated.View>
        ) : null}
      </Card>
    </Animated.View>
  );
}
