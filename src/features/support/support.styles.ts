import { StyleSheet } from "react-native-unistyles";

export const supportStyles = StyleSheet.create((theme) => ({
  intro: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: theme.typography.body.regular,
    color: theme.colors.textSecondary,
    marginBottom: theme.gap(2),
  },
  notice: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: theme.typography.body.medium,
    color: theme.colors.warning,
    marginBottom: theme.gap(2),
  },
}));
