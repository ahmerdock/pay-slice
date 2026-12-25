import { StyleSheet } from "react-native-unistyles";

export const badgeStyles = StyleSheet.create((theme) => ({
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
}));
