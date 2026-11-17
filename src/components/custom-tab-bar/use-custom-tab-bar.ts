import { useEffect, useState } from "react";
import { Animated, LayoutChangeEvent } from "react-native";
import { useUnistyles } from "react-native-unistyles";
import { ICustomTabBarProps } from "./custom-tab-bar.interface";

export default function useCustomTabBar(props: ICustomTabBarProps) {
  const { state, navigation } = props;

  const { theme } = useUnistyles();
  const [tabBarWidth, setTabBarWidth] = useState(0);

  const tabCount = state.routes.length;
  const tabWidth = tabBarWidth > 0 ? tabBarWidth / tabCount : 0;

  // React Native's Animated, not Reanimated: a Reanimated shared value here was
  // reset to its first value when the app resumed, leaving the pill on the
  // first tab while another tab was active.
  const [pillX] = useState(() => new Animated.Value(0));

  const onLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    setTabBarWidth(width);
    pillX.setValue(state.index * (width / tabCount));
  };

  useEffect(() => {
    if (tabWidth > 0) {
      Animated.spring(pillX, {
        toValue: state.index * tabWidth,
        damping: 18,
        stiffness: 180,
        mass: 0.7,
        useNativeDriver: true,
      }).start();
    }
  }, [state.index, tabWidth, pillX]);

  const pillStyle = { transform: [{ translateX: pillX }] };

  const getOnPress = (routeKey: string, routeName: string) => () => {
    const isFocused = state.routes[state.index].key === routeKey;
    const event = navigation.emit({
      type: "tabPress",
      target: routeKey,
      canPreventDefault: true,
    });
    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(routeName);
    }
  };

  const gradientColors: [string, string] = [
    theme.colors.pill,
    theme.colors.pillEnd,
  ];

  return {
    tabBarWidth,
    pillX,
    tabWidth,
    pillStyle,
    gradientColors,
    onLayout,
    getOnPress,
  };
}
