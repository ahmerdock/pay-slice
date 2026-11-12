import { StyleSheet } from "react-native-unistyles";

export const cardStyles = StyleSheet.create((theme) => ({
  container: (highlighted: boolean) => ({
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: highlighted ? theme.colors.primary : theme.colors.border,
    padding: 12,
    gap: 10,
    marginBottom: theme.gap(2),
  }),
}));
