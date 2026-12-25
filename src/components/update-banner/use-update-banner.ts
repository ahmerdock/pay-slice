import { useEffect } from "react";
import { AccessibilityInfo } from "react-native";
import { BANNER_DESCRIPTION, BANNER_TITLE } from "./update-banner.data";

// Sighted users see the card appear; screen reader users hear it, once.
export default function useUpdateBanner(visible: boolean) {
  useEffect(() => {
    if (visible) {
      AccessibilityInfo.announceForAccessibility(
        `${BANNER_TITLE}. ${BANNER_DESCRIPTION}`,
      );
    }
  }, [visible]);
}
