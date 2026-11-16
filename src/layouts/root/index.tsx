import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { UpdateBanner } from "@/components";
import { ROUTE_NAMES } from "@/constants/routes";
import useAppUpdate from "@/features/app-update/use-app-update";
import { rootStyles } from "./root.styles";
import useRootLayout from "./use-root-layout";

export default function RootLayout() {
  const { isReady, statusBarStyle } = useRootLayout();
  const update = useAppUpdate();

  if (!isReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={rootStyles.container}>
      <SafeAreaProvider>
        <StatusBar style={statusBarStyle} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name={ROUTE_NAMES.TABS} />
          <Stack.Screen name={ROUTE_NAMES.HISTORY} />
        </Stack>
        <UpdateBanner {...update} />
        <Toast position="bottom" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
