import { StyleSheet } from "react-native-unistyles";

export const updateBannerStyles = StyleSheet.create((theme) => ({
  // Spans only the top strip, and its own touches fall through (pointerEvents
  // "box-none"), so only the card itself ever captures a tap.
  overlay: (safeAreaTop: number) => ({
    position: "absolute",
    top: safeAreaTop + theme.gap(1),
    left: 0,
    right: 0,
    paddingHorizontal: theme.gap(2),
  }),
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: 6,
    elevation: 4,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontFamily: theme.typography.body.bold,
    color: theme.colors.text,
  },
  description: {
    marginTop: 1,
    fontSize: 13,
    fontFamily: theme.typography.body.regular,
    color: theme.colors.textSecondary,
  },
  restartButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
  },
  restartLabel: {
    fontSize: 14,
    fontFamily: theme.typography.body.bold,
    color: theme.colors.onPrimary,
  },
  dismissButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
}));
