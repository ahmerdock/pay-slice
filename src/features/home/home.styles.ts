import { StyleSheet } from "react-native-unistyles";

export const homeStyles = StyleSheet.create((theme) => ({
  incomeInput: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.gap(2),
    paddingVertical: theme.gap(1.5),
    marginBottom: theme.gap(2),
    fontSize: 28,
    fontVariant: ["tabular-nums"],
    fontFamily: theme.typography.body.medium,
    color: theme.colors.text,
  },
  headline: (isOver: boolean) => ({
    fontSize: 20,
    fontFamily: theme.typography.body.bold,
    fontVariant: ["tabular-nums"],
    color: isOver ? theme.colors.warning : theme.colors.text,
    marginBottom: theme.gap(1.5),
  }),
}));
