import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { Provider } from "react-redux";

import RootNavigator from "@/components/RootNavigator";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { store } from "@/redux/store";

export const unstable_settings = {
  initialRouteName: "splash",
};

// Add this to handle deep linking properly
export const linking = {
  prefixes: ["bandhanadvisor://"],
  config: {
    screens: {
      index: "",
      splash: "splash",
      "auth/login": "login",
      "auth/signup": "signup",
      agent: {
        screens: {
          "(tabs)": {
            screens: {
              dashboard: "dashboard",
              vendors: "vendors",
              profile: "profile",
            },
          },
          analytics: "analytics",
          vendors: "agent-vendors",
          "add-vendores": "add-vendors",
          "vendor-details": "vendor-details",
          "help-support": "help-support",
          about: "about",
          "personal-information": "personal-information",
        },
      },
    },
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <Provider store={store}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <RootNavigator />
        <StatusBar style="auto" />
      </ThemeProvider>
    </Provider>
  );
}
