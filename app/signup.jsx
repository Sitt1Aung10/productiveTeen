import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthButton, AuthError, AuthField, AuthScreen, AuthSwitch, RolePicker } from '../src/components/AuthScreen';
import { useAuth } from '../src/context/AuthContext';
import { pickLibraryImages } from '../src/pickProfilePhoto';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const providerTypes = ['သင်တန်းကျောင်း', 'တက္ကသိုလ်', 'လေ့ကျင့်ရေးစင်တာ', 'ကောလိပ်', 'ပညာရေးစင်တာ'];

export default function SignupScreen() {
  const { signUp } = useAuth();
  const [role, setRole] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [proofs, setProofs] = useState([]);
  const [license, setLicense] = useState(null);
  const [ownerPhoto, setOwnerPhoto] = useState(null);
  const [providerType, setProviderType] = useState(providerTypes[0]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);

  const addImages = async (which) => {
    const picked = await pickLibraryImages({ multiple: which === 'proofs', limit: which === 'proofs' ? 6 : 1 });
    if (!picked.ok) {
      if (!picked.canceled && picked.error) Alert.alert('ဓာတ်ပုံ', picked.error);
      return;
    }
    if (which === 'license') {
      setLicense(picked.images[0]);
      return;
    }
    setProofs((current) => {
      const next = [...current];
      picked.images.forEach((image) => {
        if (next.length >= 6 || next.some((item) => item.uri === image.uri)) return;
        next.push(image);
      });
      return next;
    });
  };

  const submit = async () => {
    if (submitting.current) return;
    if (!role) {
      setError('ကျောင်းသား သို့မဟုတ် သင်တန်းပေးသူ ကို ရွေးပါ။');
      return;
    }
    if (!name.trim()) {
      setError('အမည်ကို ဖြည့်ပါ။');
      return;
    }
    if (role === 'provider' && !ownerPhoto) {
      setError('သင်တန်းတာဝန်ခံ၏ ဓာတ်ပုံကို ထည့်ပါ။');
      return;
    }
    if (!emailPattern.test(email.trim())) {
      setError('မှန်ကန်သော အီးမေးလ်ကို ဖြည့်ပါ။');
      return;
    }
    if (password.length < 6) {
      setError('စကားဝှက်သည် အနည်းဆုံး စာလုံး ၆ လုံး ရှိရပါမည်။');
      return;
    }
    if (password !== confirmPassword) {
      setError('စကားဝှက် နှစ်ခု မတူညီပါ။');
      return;
    }
    submitting.current = true;
    setIsSubmitting(true);
    setError('');
    try {
      const result = await signUp({
        name,
        email,
        password,
        role,
        proofs: role === 'provider' ? proofs : [],
        license: role === 'provider' ? license : null,
        ownerPhoto: role === 'provider' ? ownerPhoto : null,
        providerType: role === 'provider' ? providerType : null,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace('/');
    } catch {
      setError('ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။ ခဏကြာပြီး ထပ်ကြိုးစားပါ။');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreen>
      <Text style={styles.title}>အကောင့်ဖွင့်ရန်</Text>
      <Text style={styles.subtitle}>အကောင့်အမျိုးအစားကို ရွေးပါ။ သင်တန်းပေးသူဖြစ်ပါက သင်တန်းဓာတ်ပုံနှင့် လိုင်စင်ဓာတ်ပုံကိုပါ တင်နိုင်ပါသည်။</Text>
      <RolePicker value={role} onChange={setRole} />
      <AuthField label="အမည်" value={name} onChangeText={setName} placeholder="သင့်အမည်" />
      <AuthField label="အီးမေးလ်" value={email} onChangeText={setEmail} placeholder="name@email.com" keyboardType="email-address" autoCapitalize="none" />
      <AuthField label="စကားဝှက်" value={password} onChangeText={setPassword} placeholder="အနည်းဆုံး စာလုံး ၆ လုံး" secure autoCapitalize="none" />
      <AuthField label="စကားဝှက် အတည်ပြုရန်" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="စကားဝှက် ပြန်ရိုက်ပါ" secure autoCapitalize="none" />
      {role === 'provider' ? (
        <View style={styles.proofs}>
          <Text style={styles.proofTitle}>သင်တန်းပေးသူ အမျိုးအစား</Text>
          <Text style={styles.proofHint}>ဤခေါင်းစဉ်ကို သင်တန်းပရိုဖိုင်တွင် သင့်အမည်ဘေးတွင် ပြပါမည်။</Text>
          <View style={styles.typeOptions}>{providerTypes.map((type) => <Pressable key={type} onPress={() => setProviderType(type)} style={[styles.typeOption, providerType === type && styles.typeOptionSelected]}><Text style={[styles.typeText, providerType === type && styles.typeTextSelected]}>{type}</Text></Pressable>)}</View>
          <Text style={[styles.proofTitle, styles.licenseTitle]}>သင်တန်းတာဝန်ခံ ဓာတ်ပုံ *</Text>
          <Text style={styles.proofHint}>ဤသင်တန်းပေးသူအကောင့်အတွက် တာဝန်ခံသူ၏ ဓာတ်ပုံကို ထည့်ပါ။</Text>
          <Pressable onPress={async () => { const picked = await pickLibraryImages({ limit: 1 }); if (picked.ok) setOwnerPhoto(picked.images[0]); else if (!picked.canceled && picked.error) Alert.alert('ဓာတ်ပုံ', picked.error); }} style={styles.pick} accessibilityRole="button"><Ionicons name="person-circle-outline" size={18} color="#C4622D" /><Text style={styles.pickText}>{ownerPhoto ? 'ဓာတ်ပုံပြောင်းရန်' : 'ဓာတ်ပုံရွေးရန်'}</Text></Pressable>
          {ownerPhoto ? <View style={styles.thumbs}><View style={styles.thumbWrap}><Image source={{ uri: ownerPhoto.uri }} style={styles.thumb} /><Pressable onPress={() => setOwnerPhoto(null)} style={styles.remove} accessibilityRole="button" accessibilityLabel="တာဝန်ခံဓာတ်ပုံ ဖယ်ရန်"><Ionicons name="close" size={12} color="#fff" /></Pressable></View></View> : null}
          <Text style={styles.proofTitle}>သင်တန်းရှိကြောင်း ဓာတ်ပုံများ</Text>
          <Text style={styles.proofHint}>အက်ဒမင်က အတည်ပြုတံဆိပ် မပေးမီ စစ်ဆေးရန်၊ တကယ်ရှိသော သင်တန်းဓာတ်ပုံများ တင်ပါ။</Text>
          <Pressable onPress={() => addImages('proofs')} style={styles.pick} accessibilityRole="button">
            <Ionicons name="images-outline" size={18} color="#C4622D" />
            <Text style={styles.pickText}>{proofs.length ? `ဓာတ်ပုံ ${proofs.length} ပုံ ရွေးပြီး` : 'ဓာတ်ပုံများ ရွေးရန်'}</Text>
          </Pressable>
          {proofs.length ? <View style={styles.thumbs}>{proofs.map((image) => <View key={image.uri} style={styles.thumbWrap}><Image source={{ uri: image.uri }} style={styles.thumb} /><Pressable onPress={() => setProofs((current) => current.filter((item) => item.uri !== image.uri))} style={styles.remove} accessibilityRole="button" accessibilityLabel="ဓာတ်ပုံဖယ်ရန်"><Ionicons name="close" size={12} color="#fff" /></Pressable></View>)}</View> : null}
          <Text style={[styles.proofTitle, styles.licenseTitle]}>လက်မှတ် / လိုင်စင် ဓာတ်ပုံ</Text>
          <Text style={styles.proofHint}>သင်တန်း၏ လက်မှတ် သို့မဟုတ် လိုင်စင်ဓာတ်ပုံကို တင်ပါ။</Text>
          <Pressable onPress={() => addImages('license')} style={styles.pick} accessibilityRole="button">
            <Ionicons name="document-text-outline" size={18} color="#C4622D" />
            <Text style={styles.pickText}>{license ? 'လိုင်စင်ဓာတ်ပုံ ရွေးပြီး' : 'လိုင်စင်ဓာတ်ပုံ ရွေးရန်'}</Text>
          </Pressable>
          {license ? <View style={styles.thumbs}><View style={styles.thumbWrap}><Image source={{ uri: license.uri }} style={styles.thumb} /><Pressable onPress={() => setLicense(null)} style={styles.remove} accessibilityRole="button" accessibilityLabel="လိုင်စင်ဓာတ်ပုံဖယ်ရန်"><Ionicons name="close" size={12} color="#fff" /></Pressable></View></View> : null}
        </View>
      ) : null}
      <AuthError message={error} />
      <AuthButton label="အကောင့်ဖွင့်ရန်" onPress={submit} loading={isSubmitting} loadingLabel="လုပ်ဆောင်နေသည်…" />
      <AuthSwitch prompt="အကောင့်ရှိပြီးသားလား?" action="ဝင်ရောက်ရန်" onPress={() => router.replace('/login')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '900', color: '#20243A', textAlign: 'center' },
  subtitle: { marginTop: 8, fontSize: 13, lineHeight: 20, color: '#898F9E', textAlign: 'center' },
  proofs: { marginTop: 18 },
  typeOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  typeOption: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 18, borderWidth: 1, borderColor: '#ECEEF4', backgroundColor: '#fff' },
  typeOptionSelected: { borderColor: '#C4622D', backgroundColor: '#FBF4EF' },
  typeText: { color: '#686E7D', fontSize: 12, fontWeight: '700' },
  typeTextSelected: { color: '#C4622D' },
  proofTitle: { fontSize: 12, fontWeight: '800', color: '#696F7E' },
  licenseTitle: { marginTop: 16 },
  proofHint: { marginTop: 4, fontSize: 12, lineHeight: 18, color: '#898F9E' },
  pick: { marginTop: 10, minHeight: 46, borderRadius: 14, borderWidth: 1, borderColor: '#E7C8B8', backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  pickText: { color: '#C4622D', fontWeight: '800', fontSize: 13 },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  thumbWrap: { width: 72, height: 72, borderRadius: 12, overflow: 'hidden', backgroundColor: '#E8EAF2' },
  thumb: { width: '100%', height: '100%' },
  remove: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: '#20243ACC', alignItems: 'center', justifyContent: 'center' },
});
