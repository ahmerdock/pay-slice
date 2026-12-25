import { StyleSheet } from "react-native-unistyles";
import type { RowTone } from "./category-row.interface";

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
  label: (tone: RowTone) => ({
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
