import { StyleSheet } from "react-native-unistyles";

export const allocationBarStyles = StyleSheet.create((theme) => ({
  container: (compact: boolean) => ({
    marginBottom: compact ? 0 : theme.gap(3),
  }),
  track: (compact: boolean) => ({
    flexDirection: "row",
    height: compact ? 8 : 14,
    borderRadius: compact ? 4 : 7,
    overflow: "hidden",
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  }),
  segment: (widthPercent: number, color: string, isLast: boolean) => ({
    width: `${widthPercent}%`,
    minWidth: 4,
    height: "100%",
    borderRightWidth: isLast ? 0 : 2,
    borderRightColor: theme.colors.background,
    backgroundColor: color,
  }),
  caption: (isOver: boolean) => ({
    marginTop: theme.gap(1),
    fontSize: 14,
    fontFamily: theme.typography.body.medium,
    color: isOver ? theme.colors.warning : theme.colors.textSecondary,
  }),
}));
