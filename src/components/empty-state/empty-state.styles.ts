import { StyleSheet } from "react-native-unistyles";

export const emptyStateStyles = StyleSheet.create((theme) => ({
  container: {
    alignItems: "center",
    paddingVertical: theme.gap(3),
    paddingHorizontal: theme.gap(2),
    marginBottom: theme.gap(2),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.track,
    borderStyle: "dashed",
  },
  title: {
    marginTop: theme.gap(1),
    fontSize: 16,
    fontFamily: theme.typography.body.bold,
    color: theme.colors.text,
  },
  description: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    fontFamily: theme.typography.body.regular,
    color: theme.colors.textSecondary,
  },
  action: {
    marginTop: theme.gap(1),
    paddingVertical: theme.gap(1),
  },
  actionText: {
    fontSize: 14,
    fontFamily: theme.typography.body.bold,
    color: theme.colors.primary,
  },
}));
