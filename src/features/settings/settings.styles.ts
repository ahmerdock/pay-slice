import { StyleSheet } from "react-native-unistyles";

export const settingsStyles = StyleSheet.create((theme) => ({
  section: {
    marginTop: theme.gap(1),
  },
  footer: {
    textAlign: "center",
    marginVertical: theme.gap(1),
    fontSize: 13,
    fontFamily: theme.typography.body.regular,
    color: theme.colors.textSecondary,
  },
}));
