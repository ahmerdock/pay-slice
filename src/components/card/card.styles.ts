import { StyleSheet } from "react-native-unistyles";

export const cardStyles = StyleSheet.create((theme) => ({
  container: (highlighted: boolean, stacked: boolean) => ({
    flexDirection: stacked ? "column" : "row",
    alignItems: stacked ? "stretch" : "center",
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: highlighted ? theme.colors.primary : theme.colors.border,
    padding: 12,
    gap: 10,
    marginBottom: theme.gap(2),
  }),
}));
