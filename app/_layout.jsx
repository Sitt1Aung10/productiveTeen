import '../src/installLocalStorage';
import { NavigationBar } from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PushNotificationBridge } from '../src/components/PushNotificationBridge';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { ListingsProvider } from '../src/context/ListingsContext';

const systemBarColor = '#FBF6F2';

export const unstable_settings = {
  anchor: 'login',
};

export default function RootLayout() {
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(systemBarColor).catch((error) => {
      if (!String(error?.message).includes('no longer available')) throw error;
    });
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ListingsProvider>
        <PushNotificationBridge />
        <StatusBar style="dark" />
        {Platform.OS === 'android' ? <NavigationBar style="dark" /> : null}
        <RootNavigator />
        </ListingsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { user } = useAuth();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FBF6F2' } }}>
      <Stack.Protected guard={!user} redirectTo="/(tabs)">
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
      </Stack.Protected>
      <Stack.Protected guard={!!user} redirectTo="/login">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="class/[id]" />
        <Stack.Screen name="chat/[id]" />
        <Stack.Screen name="create-class" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="edit-class" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="boost" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack.Protected>
    </Stack>
  );
}
