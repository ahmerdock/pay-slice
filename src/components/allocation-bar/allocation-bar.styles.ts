import { StyleSheet } from "react-native-unistyles";

export const allocationBarStyles = StyleSheet.create((theme) => ({
  container: {
    marginBottom: theme.gap(3),
  },
  track: {
    flexDirection: "row",
    height: 14,
    borderRadius: 7,
    overflow: "hidden",
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  segment: (widthPercent: number, color: string) => ({
    width: `${widthPercent}%`,
    minWidth: 4,
    height: "100%",
    borderRightWidth: 2,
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
