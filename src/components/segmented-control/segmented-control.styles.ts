import { StyleSheet } from "react-native-unistyles";

export const segmentedControlStyles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: "row",
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    padding: 4,
    gap: 4,
    marginBottom: theme.gap(2),
  },
  segment: (selected: boolean) => ({
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: selected ? theme.colors.pill : "transparent",
  }),
  label: (selected: boolean) => ({
    fontSize: 14,
    fontFamily: theme.typography.body.medium,
    color: selected ? theme.colors.onPill : theme.colors.textSecondary,
  }),
}));
