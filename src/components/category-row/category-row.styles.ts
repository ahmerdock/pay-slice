import { StyleSheet } from "react-native-unistyles";
import type { RowTone } from "./category-row.interface";

const DOT_SIZE = 12;
// Height of one line of the label (16 px DM Sans) at the normal text size.
const LABEL_LINE_HEIGHT = 21;

export const categoryRowStyles = StyleSheet.create((theme, rt) => ({
  // Level with the first line of the label, at any text size.
  dot: (color: string) => ({
    alignSelf: "flex-start",
    marginTop: (LABEL_LINE_HEIGHT * rt.fontScale - DOT_SIZE) / 2,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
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
