import { StyleSheet } from "react-native-unistyles";

export const backupStyles = StyleSheet.create((theme) => ({
  section: {
    marginTop: theme.gap(1),
  },
  note: {
    marginTop: theme.gap(1),
    fontSize: 13,
    lineHeight: 19,
    fontFamily: theme.typography.body.regular,
    color: theme.colors.textSecondary,
  },
}));
