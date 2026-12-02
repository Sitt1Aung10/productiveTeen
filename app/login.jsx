import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { AuthButton, AuthError, AuthField, AuthScreen, AuthSwitch } from '../src/components/AuthScreen';
import { useAuth } from '../src/context/AuthContext';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (loading) return;
    if (!email.trim() || !password) {
      setError('အီးမေးလ်နှင့် စကားဝှက်ကို ဖြည့်ပါ။');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await signIn({ email, password });
      if (!result.ok) {
        setLoading(false);
        setError(result.error);
        return;
      }
      router.replace('/');
    } catch {
      setLoading(false);
      setError('ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။');
    }
  };

  return (
    <AuthScreen>
      <Text style={styles.title}>အကောင့်ဝင်ရန်</Text>
      <Text style={styles.subtitle}>ကျောင်းသား သို့မဟုတ် သင်တန်းပေးသူ အကောင့်ဖြင့် ဝင်ရောက်ပါ။</Text>
      <AuthField label="အီးမေးလ်" value={email} onChangeText={setEmail} placeholder="name@email.com" keyboardType="email-address" autoCapitalize="none" />
      <AuthField label="စကားဝှက်" value={password} onChangeText={setPassword} placeholder="စကားဝှက်" secure autoCapitalize="none" />
      <AuthError message={error} />
      <AuthButton label="ဝင်ရောက်ရန်" onPress={submit} loading={loading} />
      <AuthSwitch prompt="အကောင့်မရှိသေးဘူးလား?" action="အကောင့်ဖွင့်ရန်" onPress={() => router.push('/signup')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '900', color: '#20243A', textAlign: 'center' },
  subtitle: { marginTop: 8, fontSize: 13, lineHeight: 20, color: '#898F9E', textAlign: 'center' },
});
