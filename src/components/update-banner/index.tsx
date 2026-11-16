import { useEffect } from "react";
import { AccessibilityInfo, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  FadeInUp,
  FadeOutUp,
  ReduceMotion,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUnistyles } from "react-native-unistyles";
import X from "lucide-react-native/icons/x";
import AppIcon from "../app-icon";
import {
  BANNER_DESCRIPTION,
  BANNER_TITLE,
  DISMISS_LABEL,
  RESTART_LABEL,
} from "./update-banner.data";
import { IUpdateBannerProps } from "./update-banner.interface";
import { updateBannerStyles } from "./update-banner.styles";

export default function UpdateBanner(props: IUpdateBannerProps) {
  const { visible, onRestart, onDismiss } = props;

  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();

  // Sighted users see the card appear; screen reader users hear it, once.
  useEffect(() => {
    if (visible) {
      AccessibilityInfo.announceForAccessibility(
        `${BANNER_TITLE}. ${BANNER_DESCRIPTION}`,
      );
    }
  }, [visible]);

  return (
    <View
      pointerEvents="box-none"
      style={updateBannerStyles.overlay(insets.top)}
    >
      {visible ? (
        <Animated.View
          entering={FadeInUp.reduceMotion(ReduceMotion.System)}
          exiting={FadeOutUp.reduceMotion(ReduceMotion.System)}
          accessibilityRole="alert"
          style={updateBannerStyles.card}
        >
          <View style={updateBannerStyles.textWrap}>
            <Text style={updateBannerStyles.title}>{BANNER_TITLE}</Text>
            <Text style={updateBannerStyles.description}>
              {BANNER_DESCRIPTION}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onRestart}
            accessibilityRole="button"
            accessibilityLabel={RESTART_LABEL}
            style={updateBannerStyles.restartButton}
          >
            <Text style={updateBannerStyles.restartLabel}>{RESTART_LABEL}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel={DISMISS_LABEL}
            style={updateBannerStyles.dismissButton}
          >
            <AppIcon icon={X} size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </Animated.View>
      ) : null}
    </View>
  );
}
