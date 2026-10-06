import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ListingsProvider } from '@/src/context/ListingsContext';

export default function RootLayout() {
  return <ListingsProvider><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F7F8FC' } }}><Stack.Screen name="(tabs)" /><Stack.Screen name="create-class" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} /><Stack.Screen name="boost" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} /></Stack></ListingsProvider>;
}
