import { StyleSheet } from "react-native-unistyles";

export const detailStyles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.gap(2),
  },
  safeArea: {
    flex: 1,
  },
  backButton: {
    width: 44,
    height: 44,
    marginLeft: -theme.gap(1),
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  contentContainer: {
    paddingTop: theme.gap(3),
    paddingBottom: theme.gap(2),
  },
}));
