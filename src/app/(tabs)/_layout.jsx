import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import Colors from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";

function GlassBackground() {
  return <View pointerEvents="none" style={styles.glass} />;
}

function CustomTabButton({
  children,
  accessibilityState,
  style,
  onPress,
  onLongPress,
  accessibilityLabel,
  testID,
}) {
  const isFocused = accessibilityState?.selected;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[style, styles.tabButton, isFocused && styles.activeTabButton]}
    >
      {children}
    </Pressable>
  );
}

export default function PublicTabLayout() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarBackground: () => <GlassBackground />,
        tabBarStyle: {
          position: "absolute",
          left: 20,
          right: 20,
          bottom: 18,
          height: 76,
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          paddingHorizontal: 8,
          paddingTop: 7,
          paddingBottom: 7,
          borderRadius: 40,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarButton: (props) => <CustomTabButton {...props} />,
        tabBarItemStyle: {
          flex: 1,
          marginHorizontal: 5,
          marginVertical: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "list" : "list-outline"}
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="add-task"
        options={{
          title: "Add Task",
          href: isAdmin || isManager ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle-outline" color={color} size={size + 3} />
          ),
        }}
      />

      <Tabs.Screen
        name="about"
        options={{
          title: "About",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "checkmark-circle" : "checkmark-circle-outline"}
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="contact"
        options={{
          title: "Contact",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "calendar" : "calendar-outline"}
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="team"
        options={{
          title: "Team",
          href: isAdmin ? undefined : null,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "people" : "people-outline"}
              color={color}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  glass: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: 40,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.8)",
  },
  tabButton: {
    borderRadius: 30,
  },
  activeTabButton: {
    backgroundColor: "rgba(79,70,229,0.08)",
  },
});
