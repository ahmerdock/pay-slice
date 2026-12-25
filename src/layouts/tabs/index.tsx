import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useUnistyles } from "react-native-unistyles";
import { useBottomTabBarHeight } from "expo-router/tabs";
import { ScreenTitle } from "@/components";
import type { ITabsLayoutProps } from "./tabs.interface";
import { tabsStyles } from "./tabs.styles";

export default function TabsLayout(props: ITabsLayoutProps) {
  const { children, titleProps } = props;
  const { theme } = useUnistyles();
  const tabBarHeight = useBottomTabBarHeight();

  return (
    <View style={tabsStyles.container}>
      <SafeAreaView
        edges={["top", "right", "left"]}
        style={tabsStyles.safeArea}
      >
        <ScreenTitle {...titleProps} />

        <ScrollView
          contentContainerStyle={tabsStyles.contentContainer(tabBarHeight)}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        <View pointerEvents="none" style={tabsStyles.viewBox(tabBarHeight)}>
          <LinearGradient
            colors={[`${theme.colors.background}00`, theme.colors.background]}
            style={tabsStyles.fade}
          />
          <View style={tabsStyles.solid} />
        </View>
      </SafeAreaView>
    </View>
  );
}
