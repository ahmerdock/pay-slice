import { StyleSheet } from "react-native-unistyles";

export const categoryRowStyles = StyleSheet.create((theme) => ({
  dot: (color: string) => ({
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: color,
  }),
  textWrap: {
    flex: 1,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    overflow: "hidden",
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 1,
    fontSize: 11,
    fontFamily: theme.typography.body.bold,
    color: theme.colors.primary,
  },
  label: (tone: "default" | "muted" | "warning") => ({
    fontSize: 16,
    fontFamily: theme.typography.body.bold,
    color: {
      default: theme.colors.text,
      muted: theme.colors.textSecondary,
      warning: theme.colors.warning,
    }[tone],
  }),
  percent: {
    marginTop: 2,
    fontSize: 14,
    fontFamily: theme.typography.body.regular,
    color: theme.colors.textSecondary,
  },
  amount: (isWarning: boolean) => ({
    fontSize: 16,
    fontFamily: theme.typography.body.medium,
    fontVariant: ["tabular-nums"],
    color: isWarning ? theme.colors.warning : theme.colors.text,
  }),
}));
