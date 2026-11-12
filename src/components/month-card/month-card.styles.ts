import { StyleSheet } from "react-native-unistyles";

export const monthCardStyles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.gap(1.5),
  },
  headerText: {
    flex: 1,
  },
  month: {
    fontSize: 16,
    fontFamily: theme.typography.body.bold,
    color: theme.colors.text,
  },
  income: {
    marginTop: 2,
    fontSize: 14,
    fontFamily: theme.typography.body.regular,
    fontVariant: ["tabular-nums"],
    color: theme.colors.textSecondary,
  },
  over: {
    marginTop: 2,
    fontSize: 13,
    fontFamily: theme.typography.body.medium,
    color: theme.colors.warning,
  },
  saved: {
    alignItems: "flex-end",
  },
  savedAmount: {
    fontSize: 16,
    fontFamily: theme.typography.body.bold,
    fontVariant: ["tabular-nums"],
    color: theme.colors.primary,
  },
  savedCaption: {
    marginTop: 2,
    fontSize: 12,
    fontFamily: theme.typography.body.medium,
    color: theme.colors.textSecondary,
  },
  bar: {
    marginTop: theme.gap(1.5),
  },
  details: {
    marginTop: theme.gap(1.5),
    paddingTop: theme.gap(0.5),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.gap(1.5),
    paddingTop: theme.gap(1.5),
  },
  dot: (color: string) => ({
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: color,
  }),
  dotSpacer: {
    width: 10,
  },
  rowText: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rowLabel: (tone: "default" | "muted" | "warning") => ({
    flexShrink: 1,
    fontSize: 15,
    fontFamily: theme.typography.body.medium,
    color: {
      default: theme.colors.text,
      muted: theme.colors.textSecondary,
      warning: theme.colors.warning,
    }[tone],
  }),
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
  percent: {
    fontSize: 14,
    fontFamily: theme.typography.body.regular,
    fontVariant: ["tabular-nums"],
    color: theme.colors.textSecondary,
    minWidth: 48,
    textAlign: "right",
  },
  amount: (tone: "default" | "muted" | "warning") => ({
    minWidth: 72,
    textAlign: "right",
    fontSize: 15,
    fontFamily: theme.typography.body.medium,
    fontVariant: ["tabular-nums"],
    color: tone === "warning" ? theme.colors.warning : theme.colors.text,
  }),
}));
