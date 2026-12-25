import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUnistyles } from "react-native-unistyles";
import { AppIcon, ScreenTitle } from "@/components";
import type { IDetailLayoutProps } from "./detail.interface";
import { detailStyles } from "./detail.styles";

// A page opened from a tab, with a back button and no tab bar.
export default function DetailLayout(props: IDetailLayoutProps) {
  const { children, titleProps } = props;

  const { theme } = useUnistyles();

  return (
    <View style={detailStyles.container}>
      <SafeAreaView style={detailStyles.safeArea}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          onPress={() => router.back()}
          style={detailStyles.backButton}
        >
          <AppIcon icon={ChevronLeft} size={26} color={theme.colors.text} />
        </Pressable>

        <ScreenTitle {...titleProps} />

        <ScrollView
          contentContainerStyle={detailStyles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
