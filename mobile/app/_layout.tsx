import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import React, { useEffect, useState, useMemo } from "react";
import { View, StyleSheet } from "react-native";
import { AuthProvider, useAuth } from "@/store/auth";
import { UserListingsProvider } from "@/store/userListings";
import { ToastProvider } from "@/components/GlobalToastProvider";
import ErrorBoundary from "@/components/ErrorBoundary";
import Colors from "@/constants/colors";
import SplashScreen from "./splash";
import { StatusBar } from 'expo-status-bar';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: 1,
    },
  },
});

function RootLayoutNav({ onReady }: { onReady?: () => void }) {
  const [showSplash, setShowSplash] = useState(true);
  useAuth(); // Keep auth context for auth state management

  useEffect(() => {
    if (onReady) onReady();
  }, [onReady]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000); // Reduced from 3 seconds to 2 seconds for better UX

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
        headerStyle: { backgroundColor: Colors.white },
        headerTintColor: Colors.text,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      {/* User App Screens */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="search" options={{ headerShown: false }} />
      <Stack.Screen name="listing/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="chat/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="otp" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="seller/[sellerId]" options={{ title: "Seller Profile" }} />
      <Stack.Screen name="report" options={{ headerShown: false }} />
      <Stack.Screen name="boost" options={{ headerShown: false }} />
      <Stack.Screen name="favorites" options={{ title: "Saved Items" }} />
      <Stack.Screen name="saved-alerts" options={{ headerShown: false }} />
      <Stack.Screen name="notifications" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ title: "Settings" }} />
      <Stack.Screen name="edit-listing" options={{ headerShown: false }} />
      
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <DynamicGestureHandler>
          <AuthProvider>
            <UserListingsProvider>
              <ToastProvider>
                 <StatusBar style="light" />
                <RootLayoutNav />
              </ToastProvider>
            </UserListingsProvider>
          </AuthProvider>
        </DynamicGestureHandler>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

function DynamicGestureHandler({ children }: { children: React.ReactNode }) {
  const [HandlerComponent, setHandlerComponent] = React.useState<React.ComponentType<any> | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const mod = await import('react-native-gesture-handler');
        // Prefer GestureHandlerRootView if available
        const Comp = mod?.GestureHandlerRootView ?? null;
        if (mounted && Comp) setHandlerComponent(() => Comp);
      } catch {
        // ignore; fallback will be plain View
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const Wrapper = HandlerComponent ?? View;
  return <Wrapper style={styles.wrapper}>{children}</Wrapper>;
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
