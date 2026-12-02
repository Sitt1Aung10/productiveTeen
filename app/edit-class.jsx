import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { useListings } from '../src/context/ListingsContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EditClass() {
  const params = useLocalSearchParams();
  const listingId = Array.isArray(params.listingId) ? params.listingId[0] : params.listingId;
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { listings, updateListing } = useListings();
  const item = listings.find((listing) => String(listing.id) === String(listingId));
  const owns = item && String(item.provider?.id) === String(user?.id);
  const [schedule, setSchedule] = useState(item?.schedule || '');
  const [primaryPhone, setPrimaryPhone] = useState(item?.primaryPhone || '');
  const [secondaryPhone, setSecondaryPhone] = useState(item?.secondaryPhone || '');
  const [classMode, setClassMode] = useState(item?.classMode === 'online' ? 'online' : 'physical');
  const [givesCertification, setGivesCertification] = useState(Boolean(item?.givesCertification));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!owns || saving) return;
    if (!schedule.trim()) {
      Alert.alert('အချိန် ဖြည့်ပါ', 'သင်တန်းအချိန်ကို ဖြည့်ပေးပါ။');
      return;
    }
    if (!primaryPhone.trim()) {
      Alert.alert('ဖုန်းနံပါတ် ဖြည့်ပါ', 'အဓိက ဖုန်းနံပါတ် လိုအပ်ပါသည်။');
      return;
    }
    setSaving(true);
    const result = await updateListing({
      id: item.id,
      schedule: schedule.trim(),
      primaryPhone: primaryPhone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      givesCertification,
      classMode,
    });
    setSaving(false);
    if (!result?.ok) {
      Alert.alert('ပြင်၍ မရပါ', result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။');
      return;
    }
    router.back();
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.top,{paddingTop:insets.top+10}]}>
        <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button">
          <Ionicons name="arrow-back" size={21} color="#33384A" />
        </Pressable>
        <Text style={styles.topTitle}>သင်တန်းပြင်ရန်</Text>
      </View>
      {!owns ? (
        <Text style={styles.missing}>ဤသင်တန်းကို ပြင်ခွင့် မရှိပါ။</Text>
      ) : (
        <>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>သင်တန်းအချိန်၊ ဖုန်းနံပါတ်၊ ပုံစံနှင့် လက်မှတ်ကို ပြင်နိုင်ပါသည်။</Text>
            <Text style={styles.label}>သင်တန်းပုံစံ</Text>
            <View style={styles.choiceRow}>
              {[['physical', 'နေရာတွင် လာတက်ရမည်'], ['online', 'အွန်လိုင်း']].map(([value, label]) => (
                <Pressable key={value} onPress={() => setClassMode(value)} style={[styles.choice, classMode === value && styles.choiceSelected]}>
                  <Text style={[styles.choiceText, classMode === value && styles.choiceTextSelected]}>{label}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={() => setGivesCertification((current) => !current)} style={styles.checkRow}>
              <View style={[styles.checkbox, givesCertification && styles.checkboxOn]}>{givesCertification ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}</View>
              <Text style={styles.checkText}>{givesCertification ? 'လက်မှတ်ထုတ်ပေးသည်' : 'လက်မှတ်မထုတ်ပါ'}</Text>
            </Pressable>
            <Text style={styles.label}>သင်တန်းအချိန်</Text>
            <TextInput
              value={schedule}
              onChangeText={setSchedule}
              placeholder="ဥပမာ - စနေနေ့ · မနက် ၁၁:၀၀"
              style={styles.input}
              maxLength={120}
            />
            <Text style={styles.label}>အဓိက ဖုန်းနံပါတ် *</Text>
            <TextInput
              value={primaryPhone}
              onChangeText={setPrimaryPhone}
              placeholder="ဥပမာ - 09 123 456 789"
              style={styles.input}
              keyboardType="phone-pad"
              maxLength={32}
            />
            <Text style={styles.label}>အရန် ဖုန်းနံပါတ်</Text>
            <TextInput
              value={secondaryPhone}
              onChangeText={setSecondaryPhone}
              placeholder="ဥပမာ - 09 987 654 321"
              style={styles.input}
              keyboardType="phone-pad"
              maxLength={32}
            />
          </ScrollView>
          <View style={[styles.footer,{paddingBottom:Math.max(insets.bottom,16)}]}>
            <Pressable onPress={save} style={[styles.save, saving && styles.saving]} disabled={saving} accessibilityRole="button">
              <Text style={styles.saveText}>{saving ? 'သိမ်းနေသည်…' : 'သိမ်းရန်'}</Text>
            </Pressable>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF6F2' },
  top: { paddingHorizontal: 20, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  topTitle: { fontSize: 16, fontWeight: '800', color: '#20243A', flex: 1 },
  body: { padding: 22, paddingBottom: 30 },
  title: { fontSize: 22, fontWeight: '900', color: '#20243A' },
  subtitle: { fontSize: 13, color: '#898F9E', marginTop: 6 },
  label: { fontSize: 12, fontWeight: '800', color: '#696F7E', marginBottom: 8, marginTop: 16 },
  input: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#ECEEF4', paddingHorizontal: 14, paddingVertical: 14, fontSize: 14, color: '#20243A' },
  choiceRow: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 13, borderRadius: 14, borderWidth: 1, borderColor: '#ECEEF4', alignItems: 'center' },
  choiceSelected: { backgroundColor: '#C4622D', borderColor: '#C4622D' },
  choiceText: { fontSize: 12, fontWeight: '700', color: '#686E7D', textAlign: 'center' },
  choiceTextSelected: { color: '#fff' },
  checkRow: { marginTop: 16, backgroundColor: '#fff', padding: 13, borderRadius: 14, borderWidth: 1, borderColor: '#ECEEF4', flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: { width: 21, height: 21, borderWidth: 1.5, borderColor: '#B9BECA', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: '#12A889', borderColor: '#12A889' },
  checkText: { fontSize: 13, fontWeight: '800', color: '#34394D' },
  missing: { margin: 22, color: '#777E8D' },
  footer: { padding: 18, paddingBottom: 16, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#ECEEF4' },
  save: { height: 53, borderRadius: 15, backgroundColor: '#C4622D', alignItems: 'center', justifyContent: 'center' },
  saving: { opacity: 0.7 },
  saveText: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
