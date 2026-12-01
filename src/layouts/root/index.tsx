import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from "react-native-safe-area-context";
import { AppToast, UpdateBanner } from "@/components";
import { ROUTE_NAMES } from "@/constants/routes";
import useAppUpdate from "@/lib/app-update/use-app-update";
import { rootStyles } from "./root.styles";
import useRootLayout from "./use-root-layout";

export default function RootLayout() {
  const { isReady, statusBarStyle, backgroundColor, onLayoutRootView } =
    useRootLayout();
  const update = useAppUpdate();

  if (!isReady) {
    return null;
  }

  return (
    <GestureHandlerRootView
      style={rootStyles.container}
      onLayout={onLayoutRootView}
    >
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style={statusBarStyle} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor },
          }}
        >
          <Stack.Screen name={ROUTE_NAMES.TABS} />
          <Stack.Screen name={ROUTE_NAMES.HISTORY} />
          <Stack.Screen name={ROUTE_NAMES.BACKUP} />
        </Stack>
        <UpdateBanner {...update} />
        <AppToast />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
