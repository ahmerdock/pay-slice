import { Pressable, Text, View } from "react-native";
import type { ISegmentedControlProps } from "./segmented-control.interface";
import { segmentedControlStyles } from "./segmented-control.styles";

export default function SegmentedControl<T extends string>(
  props: ISegmentedControlProps<T>,
) {
  const { options, value, onChange, accessibilityLabel } = props;

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={segmentedControlStyles.container}
    >
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={segmentedControlStyles.segment(selected)}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={segmentedControlStyles.label(selected)}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
