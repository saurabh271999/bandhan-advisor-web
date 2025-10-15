import { Stack, useNavigation, useRouter, useSegments } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";
import { AlertModal } from "../../components/dialog/AlertModal";

export default function AgentLayout() {
  const router = useRouter();
  const segments = useSegments();
  const navigation = useNavigation();
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const tabHistoryRef = useRef<string[]>([]);

  const navigateToTab = useCallback(
    (tab: "dashboard" | "vendors" | "profile") => {
      router.replace(`/agent/(tabs)/${tab}` as any);
    },
    [router]
  );

  // Track tab navigation history to support back-through-tabs behavior
  useEffect(() => {
    const tabRoutes = ["dashboard", "vendors", "profile"] as const;
    const currentRoute = segments[segments.length - 1];
    if (
      currentRoute &&
      (tabRoutes as readonly string[]).includes(currentRoute)
    ) {
      const history = tabHistoryRef.current;
      if (history[history.length - 1] !== currentRoute) {
        history.push(currentRoute);
        if (history.length > 20) history.shift();
      }
    }
  }, [segments]);

  // Handle Android back button for non-tab screens
  useEffect(() => {
    const backAction = () => {
      const currentRoute = segments[segments.length - 1];
      const tabRoutes = ["dashboard", "vendors", "profile"];

      const isTab = currentRoute && tabRoutes.includes(currentRoute);

      // Handle back within tab routes using our history stack
      if (isTab) {
        const history = tabHistoryRef.current;
        if (history.length > 1) {
          // Pop current and navigate to previous tab
          history.pop();
          const previousTab = history[history.length - 1];
          if (previousTab) {
            navigateToTab(previousTab as "dashboard" | "vendors" | "profile");
            return true;
          }
        }
      }

      // If on dashboard tab, show exit confirmation
      if (currentRoute === "dashboard") {
        if (!exitModalVisible) {
          setExitModalVisible(true);
        }
        return true; // Prevent default behavior while modal is shown
      }

      // If on another tab without history (e.g., opened directly), go to dashboard
      if (isTab) {
        navigateToTab("dashboard");
        tabHistoryRef.current = ["dashboard"];
        return true;
      }

      // For non-tab screens: allow default back if possible; otherwise go to dashboard
      // @ts-ignore
      const canGoBack =
        navigation &&
        typeof (navigation as any).canGoBack === "function" &&
        (navigation as any).canGoBack();
      if (canGoBack) {
        return false; // allow normal back within stack screens
      }
      navigateToTab("dashboard");
      tabHistoryRef.current = ["dashboard"];
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [segments, navigation, navigateToTab]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="vendors" />
        <Stack.Screen name="add-vendores" />
        <Stack.Screen name="vendor-details" />
        <Stack.Screen name="help-support" />
        <Stack.Screen name="about" />
        <Stack.Screen name="personal-information" />
      </Stack>

      <AlertModal
        visible={exitModalVisible}
        title="Exit App"
        message="Are you sure you want to exit the app?"
        type="info"
        primaryText="Exit"
        secondaryText="Cancel"
        onPrimary={() => {
          setExitModalVisible(false);
          BackHandler.exitApp();
        }}
        onSecondary={() => {
          setExitModalVisible(false);
        }}
        onClose={() => {
          setExitModalVisible(false);
        }}
      />
    </>
  );
}
