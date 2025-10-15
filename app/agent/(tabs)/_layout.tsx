import { Ionicons } from "@expo/vector-icons";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export const unstable_settings = {
  initialRouteName: "dashboard",
};

export default function AgentTabsLayout() {
  const colorScheme = useColorScheme();

  const agentTabs = [
    {
      name: "dashboard",
      title: "Dashboard",
      icon: "home" as const,
      iconOutline: "home-outline" as const,
    },
    {
      name: "vendors",
      title: "Vendors",
      icon: "people" as const,
      iconOutline: "people-outline" as const,
    },
    {
      name: "profile",
      title: "Profile",
      icon: "person" as const,
      iconOutline: "person-outline" as const,
    },
  ];

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.light.agent,
          tabBarInactiveTintColor: Colors.light.tabIconDefault,
          tabBarStyle: {
            backgroundColor: Colors.light.background,
            borderTopWidth: 0.5,
            borderTopColor: Colors.light.border,
            height: 83,
            paddingBottom: 34,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: "500",
            marginTop: 4,
          },
          headerShown: false,
        }}
      >
        {agentTabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? tab.icon : tab.iconOutline}
                  size={24}
                  color={color}
                />
              ),
            }}
          />
        ))}
      </Tabs>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
