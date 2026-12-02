import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { colors } from '../../src/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const insets = useSafeAreaInsets();

  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: '#9AA0AE', tabBarStyle: { height: 62 + insets.bottom, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8), borderTopColor: '#EEF0F5', backgroundColor: '#fff' }, tabBarLabelStyle: { fontSize: 10, fontWeight: '600' } }}>
      <Tabs.Screen name="index" options={{ title: 'ပင်မစာမျက်နှာ', tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} /> }} />
      <Tabs.Screen name="saved" options={{ title: 'သိမ်းထားသော', tabBarIcon: ({ color, size }) => <Ionicons name="heart" color={color} size={size} /> }} />
      <Tabs.Screen name="messages" options={{ title: 'စာတိုများ', tabBarIcon: ({ color, size }) => <Ionicons name="chatbubble-ellipses" color={color} size={size} /> }} />
      <Tabs.Protected guard={!isStudent}>
        <Tabs.Screen name="provider" options={{ title: 'ဝန်ဆောင်မှုပေးသူ', tabBarIcon: ({ color, size }) => <Ionicons name="grid" color={color} size={size} /> }} />
      </Tabs.Protected>
      <Tabs.Protected guard={isStudent}>
        <Tabs.Screen name="profile" options={{ title: 'ပရိုဖိုင်', tabBarIcon: ({ color, size }) => <Ionicons name="person" color={color} size={size} /> }} />
      </Tabs.Protected>
    </Tabs>
  );
}
