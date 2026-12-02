import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bluemark, hasBluemark } from '../../src/components/Bluemark';
import { PasswordForm, ProfilePhoto } from '../../src/components/ProfileEditor';
import { isProviderBanned, useAuth } from '../../src/context/AuthContext';
import { useListings } from '../../src/context/ListingsContext';
import { categoryLabels } from '../../src/labels';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/theme';

export default function ProviderHub() {
  const { listings, removeListing } = useListings();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const mine = listings.filter((item) => String(item.provider?.id) === String(user?.id));
  const banned = isProviderBanned(user);
  const showMark = Boolean(user?.bluemark) || mine.some((item) => hasBluemark(item.provider));
  if (user?.role === 'student') return <Redirect href="/profile" />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content,{paddingTop:insets.top+18,paddingBottom:insets.bottom+20}]}>
      <Text style={styles.title}>သင်တန်းပေးသူ စင်တာ</Text>
      <View style={styles.nameRow}>
        <Text style={styles.account}>သင်တန်းပေးသူ အကောင့် · {user?.name}</Text>
        <Bluemark visible={showMark} />
      </View>
      {banned ? <Text style={styles.bannedNote}>ဤအကောင့်ကို ယာယီပိတ်ထားသည်။ ပိတ်ထားချိန်ကုန်မှ သင်တန်းပြန်တင်နိုင်ပါသည်။</Text> : null}
      <ProfilePhoto size={88} />
      <Text style={styles.sub}>သင့်သင်တန်းများကို လူငယ်များထံ မျှဝေပါ။</Text>
      <Pressable style={[styles.primary, banned && styles.primaryDisabled]} onPress={() => {
        if (banned) {
          Alert.alert('အကောင့်ပိတ်ထားသည်', 'ဤသင်တန်းပေးသူအကောင့်ကို ယာယီပိတ်ထားသဖြင့် သင်တန်းတင်၍ မရပါ။');
          return;
        }
        router.push('/create-class');
      }}>
        <Ionicons name="add-circle" size={21} color="#fff" />
        <Text style={styles.primaryText}>သင်တန်းအသစ် တင်ရန်</Text>
        <Ionicons name="arrow-forward" size={18} color="#fff" />
      </Pressable>
      <Pressable style={styles.boost} onPress={() => router.push('/boost')}>
        <View style={styles.boostIcon}><Ionicons name="flash" size={19} color="#FF8A4C" /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>သင်တန်းကို မြှင့်တင်ရန်</Text>
          <Text style={styles.cardSub}>အနီးအနားမှ ကျောင်းသားများထံ ရောက်ရှိပါ</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#969CAB" />
      </Pressable>
      <PasswordForm />
      <Text style={styles.section}>သင်တန်းများ · {mine.length}</Text>
      {mine.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={styles.dot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>{item.title}</Text>
            <Text style={styles.cardSub}>{categoryLabels[item.category] || item.category} · {item.schedule}</Text>
          </View>
          <Text style={item.featured ? styles.live : styles.draft}>{item.featured ? 'ဖော်ပြနေသည်' : 'မူကြမ်း'}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="သင်တန်းပြင်ရန်" onPress={() => router.push({ pathname: '/edit-class', params: { listingId: item.id } })}>
            <Text style={styles.edit}>ပြင်ရန်</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="သင်တန်းဖျက်ရန်" onPress={() => Alert.alert('သင်တန်းဖျက်ရန်', item.title, [
            { text: 'မဖျက်ပါ', style: 'cancel' },
            { text: 'ဖျက်ရန်', style: 'destructive', onPress: async () => {
              const result = await removeListing(item.id);
              if (!result?.ok) Alert.alert('ဖျက်၍ မရပါ', result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။');
            } },
          ])}>
            <Text style={styles.remove}>ဖျက်ရန်</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: 20, paddingTop: 20, paddingBottom: 20, width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: { fontSize: 25, fontWeight: '900', color: colors.ink },
  account: { color: colors.primary, fontWeight: '800', fontSize: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  bannedNote: { marginTop: 10, color: colors.danger, fontWeight: '700', fontSize: 12, lineHeight: 18 },
  primaryDisabled: { opacity: 0.45 },
  sub: { color: colors.muted, marginTop: 16, marginBottom: 21, textAlign: 'center' },
  primary: { height: 58, borderRadius: 17, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  primaryText: { flex: 1, marginLeft: 9, color: '#fff', fontWeight: '800', fontSize: 14 },
  boost: { backgroundColor: '#fff', borderRadius: 17, padding: 15, marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 11, borderColor: colors.line, borderWidth: 1 },
  boostIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#FFF1E9', alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '800', color: colors.ink },
  cardSub: { fontSize: 11, color: '#9298A5', marginTop: 4 },
  section: { fontSize: 17, fontWeight: '900', color: colors.ink, marginTop: 28, marginBottom: 9 },
  row: { backgroundColor: '#fff', padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },
  rowTitle: { fontSize: 13, fontWeight: '800', color: colors.ink },
  live: { color: colors.success, fontWeight: '900', fontSize: 9 },
  draft: { color: '#A3A8B4', fontWeight: '900', fontSize: 9 },
  edit: { color: colors.primary, fontWeight: '800', fontSize: 11 },
  remove: { color: '#D14343', fontWeight: '800', fontSize: 11 },
});
