import { StyleSheet } from "react-native-unistyles";

export const promptSheetStyles = StyleSheet.create((theme) => ({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: theme.gap(3),
    paddingBottom: theme.gap(4),
  },
  handle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.track,
    marginBottom: theme.gap(2),
  },
  title: {
    fontFamily: theme.typography.body.bold,
    fontSize: 24,
    color: theme.colors.text,
    marginBottom: theme.gap(1),
  },
  description: {
    fontSize: 16,
    lineHeight: 23,
    fontFamily: theme.typography.body.regular,
    color: theme.colors.text,
    marginBottom: theme.gap(3),
  },
  button: (variant: "primary" | "secondary") => ({
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.gap(1.5),
    borderRadius: 12,
    marginBottom: theme.gap(1.5),
    backgroundColor:
      variant === "primary"
        ? theme.colors.primary
        : theme.colors.backgroundSecondary,
  }),
  buttonText: (variant: "primary" | "secondary") => ({
    fontSize: 16,
    fontFamily: theme.typography.body.bold,
    color: variant === "primary" ? theme.colors.onPrimary : theme.colors.text,
  }),
  note: {
    textAlign: "center",
    fontSize: 13,
    lineHeight: 18,
    fontFamily: theme.typography.body.regular,
    color: theme.colors.textSecondary,
  },
  stopButton: {
    alignItems: "center",
    paddingVertical: theme.gap(1.5),
  },
  stopText: {
    fontSize: 14,
    fontFamily: theme.typography.body.medium,
    color: theme.colors.textSecondary,
  },
}));
