import { StyleSheet } from "react-native-unistyles";

export const screenTitleStyles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 34,
    fontFamily: theme.typography.body.bold,
    color: theme.colors.text,
  },
}));
