import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { pickProfilePhoto } from '../pickProfilePhoto';
import { colors } from '../theme';
import { AuthButton, AuthError, AuthField } from './AuthScreen';

export function ProfilePhoto({ size = 104 }) {
  const { user, updatePhoto } = useAuth();
  const [error, setError] = useState('');
  const initial = (user?.name || 'မ').trim().charAt(0);

  const choosePhoto = async () => {
    const picked = await pickProfilePhoto();
    if (!picked.ok) {
      if (!picked.canceled) setError(picked.error);
      return;
    }
    const saved = await updatePhoto(picked.uri);
    if (!saved?.ok) {
      setError(saved?.error || 'ပရိုဖိုင်ဓာတ်ပုံ သိမ်း၍ မရပါ။');
      return;
    }
    setError('');
  };

  return (
    <View style={styles.photoWrap}>
      <Pressable onPress={choosePhoto} accessibilityRole="button" accessibilityLabel="ပရိုဖိုင်ဓာတ်ပုံ ပြောင်းရန်">
        <View style={[styles.photo, { width: size, height: size, borderRadius: size / 2 }]}>
          {user?.photoUri ? (
            <Image source={{ uri: user.photoUri }} style={{ width: size, height: size }} />
          ) : (
            <Text style={[styles.initial, { fontSize: size * 0.36 }]}>{initial}</Text>
          )}
          <View style={styles.camera}>
            <Ionicons name="camera" size={16} color="#fff" />
          </View>
        </View>
      </Pressable>
      <Pressable onPress={choosePhoto} accessibilityRole="button">
        <Text style={styles.photoAction}>{user?.photoUri ? 'ဓာတ်ပုံပြောင်းရန်' : 'ဓာတ်ပုံတင်ရန်'}</Text>
      </Pressable>
      <AuthError message={error} />
    </View>
  );
}

export function PasswordForm() {
  const { changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const submit = async () => {
    if (!currentPassword || !nextPassword || !confirmPassword) {
      setSaved(false);
      setError('စကားဝှက်အကွက်များကို ဖြည့်ပါ။');
      return;
    }
    if (nextPassword !== confirmPassword) {
      setSaved(false);
      setError('စကားဝှက်အသစ် နှစ်ခု မတူညီပါ။');
      return;
    }
    const result = await changePassword({ currentPassword, nextPassword });
    if (!result.ok) {
      setSaved(false);
      setError(result.error);
      return;
    }
    setCurrentPassword('');
    setNextPassword('');
    setConfirmPassword('');
    setError('');
    setSaved(true);
  };

  return (
    <View style={styles.password}>
      <Text style={styles.section}>စကားဝှက်ပြောင်းရန်</Text>
      <AuthField label="လက်ရှိ စကားဝှက်" value={currentPassword} onChangeText={setCurrentPassword} placeholder="လက်ရှိ စကားဝှက်" secure autoCapitalize="none" />
      <AuthField label="စကားဝှက်အသစ်" value={nextPassword} onChangeText={setNextPassword} placeholder="အနည်းဆုံး စာလုံး ၆ လုံး" secure autoCapitalize="none" />
      <AuthField label="စကားဝှက်အသစ် အတည်ပြုရန်" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="စကားဝှက်အသစ် ပြန်ရိုက်ပါ" secure autoCapitalize="none" />
      <AuthError message={error} />
      {saved ? <Text style={styles.saved}>စကားဝှက် ပြောင်းပြီးပါပြီ။</Text> : null}
      <AuthButton label="စကားဝှက်သိမ်းရန်" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  photoWrap: { alignItems: 'center', marginTop: 8 },
  photo: { backgroundColor: colors.avatar, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initial: { fontWeight: '800', color: colors.primary },
  camera: { position: 'absolute', right: 2, bottom: 2, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  photoAction: { marginTop: 12, color: colors.primary, fontWeight: '800', fontSize: 13 },
  password: { marginTop: 28 },
  section: { fontSize: 17, fontWeight: '900', color: colors.ink },
  saved: { marginTop: 14, color: colors.success, fontSize: 13, fontWeight: '700' },
});
