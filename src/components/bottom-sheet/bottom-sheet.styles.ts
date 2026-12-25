import { StyleSheet } from "react-native-unistyles";

export const bottomSheetStyles = StyleSheet.create((theme) => ({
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
}));
