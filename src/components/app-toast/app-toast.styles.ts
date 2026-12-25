import { StyleSheet } from "react-native-unistyles";
import { TOAST_MAX_WIDTH } from "./app-toast.data";

export const appToastStyles = StyleSheet.create((theme) => ({
  toast: (stripeColor: string) => ({
    // The library fixes a toast at 60 x 340 with one line per row. Let it grow
    // for a longer message and shrink on a narrow screen.
    height: "auto" as const,
    minHeight: 60,
    width: "92%" as const,
    maxWidth: TOAST_MAX_WIDTH,
    paddingVertical: theme.gap(1),
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    borderLeftWidth: 5,
    borderLeftColor: stripeColor,
    borderRadius: 12,
  }),
  text1: {
    color: theme.colors.text,
    fontFamily: theme.typography.body.bold,
    fontSize: 14,
    // A custom bold face is already bold; Android would fake bold over it.
    fontWeight: "normal",
  },
  text2: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.body.regular,
    fontSize: 13,
  },
}));
