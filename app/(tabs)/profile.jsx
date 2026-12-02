import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PasswordForm } from '../../src/components/ProfileEditor';
import { useAuth } from '../../src/context/AuthContext';
import { formatKyat, studentPackage } from '../../src/data';
import { colors } from '../../src/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  if (user?.role !== 'student') return <Redirect href="/" />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 18, paddingBottom: insets.bottom + 20 }]} showsVerticalScrollIndicator={false}>
      <Pressable style={styles.pack} onPress={() => router.push('/boost')} accessibilityRole="button">
        <View style={styles.packIcon}><Ionicons name="search" size={18} color="#2F6FED" /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.packName}>{studentPackage.name}</Text>
          <Text style={styles.packDesc}>{studentPackage.description}</Text>
        </View>
        <Text style={styles.packPrice}>{formatKyat(studentPackage.price)}</Text>
      </Pressable>
      <PasswordForm />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 22, width: '100%', maxWidth: 520, alignSelf: 'center' },
  pack: { backgroundColor: '#fff', borderRadius: 17, padding: 14, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.line },
  packIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#EAF1FF', alignItems: 'center', justifyContent: 'center' },
  packName: { fontSize: 14, fontWeight: '900', color: '#25293D' },
  packDesc: { fontSize: 11, color: '#777E8D', marginTop: 3 },
  packPrice: { fontSize: 14, fontWeight: '900', color: '#25293D' },
});
