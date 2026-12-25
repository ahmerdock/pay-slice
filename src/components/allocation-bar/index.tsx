import { Text, View } from "react-native";
import { formatPercent } from "@/utils/format";
import { getSegmentWidthPercent } from "./allocation-bar.utils";
import type { IAllocationBarProps } from "./allocation-bar.interface";
import { allocationBarStyles } from "./allocation-bar.styles";

export default function AllocationBar(props: IAllocationBarProps) {
  const { segments, totalPercent, remainingPercent, compact = false } = props;
  const isOver = remainingPercent < 0;

  const caption = isOver
    ? `Over by ${formatPercent(-remainingPercent)}`
    : `${formatPercent(totalPercent)} allocated`;

  return (
    <View style={allocationBarStyles.container(compact)}>
      <View style={allocationBarStyles.track(compact)}>
        {segments.map((segment, index) => (
          <View
            key={segment.id}
            style={allocationBarStyles.segment(
              getSegmentWidthPercent(segment.percent, totalPercent),
              segment.color,
              index === segments.length - 1,
            )}
          />
        ))}
      </View>
      {compact ? null : (
        <Text style={allocationBarStyles.caption(isOver)}>{caption}</Text>
      )}
    </View>
  );
}
