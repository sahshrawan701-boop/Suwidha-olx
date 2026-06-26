import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Platform } from "react-native";
import PostIcon from "@/components/PostIcon";
import Colors from "@/constants/colors";
import { ToastProvider } from "@/components/GlobalToastProvider";

export default function TabLayout() {
  return (
    <ToastProvider>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.inactive,
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Colors.white,
            borderTopColor: Colors.borderLight,
            borderTopWidth: 1,
            height: 100,
            paddingTop: 5,
            paddingBottom: 5,
            ...Platform.select({
              ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -2 },
                shadowOpacity: 0.04,
                shadowRadius: 8,
              },
              android: {
                elevation: 8,
              },
            }),
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600' as const,
            color: '#374151',
          },
        }}
      >
      <Tabs.Screen
        name="(home)"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "home" : "home-outline"} 
              size={size} 
              color={focused ? Colors.primary : color} 
            />
          ),
        }}
      />

      <Tabs.Screen
        name="chats"
        options={{
          title: "Chats",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "chatbubble" : "chatbubble-outline"} 
              size={size} 
              color={focused ? Colors.primary : color} 
            />
          ),
          tabBarBadge: 3,
          tabBarBadgeStyle: {
            backgroundColor: Colors.danger,
            fontSize: 10,
            minWidth: 18,
            height: 18,
            lineHeight: 18,
          },
        }}
      />

      <Tabs.Screen
        name="sell"
        options={{
          title: "Sell",
          tabBarIcon: ({ focused }) => (
            <PostIcon />
          ),
        }}
      />

      <Tabs.Screen
        name="my-listings"
        options={{
          title: "My Ads",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "storefront" : "storefront-outline"} 
              size={size} 
              color={focused ? Colors.primary : color} 
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "person" : "person-outline"} 
              size={size} 
              color={focused ? Colors.primary : color} 
            />
          ),
        }}
      />
    </Tabs>
    </ToastProvider>
  );
}

const styles = StyleSheet.create({
  sellButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: Colors.white,
    backgroundColor: Colors.primaryBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 50,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  sellButtonActive: {
    backgroundColor: Colors.primaryDark,
  },
});