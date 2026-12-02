import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const accountRoles = [
  { value: 'student', label: 'ကျောင်းသား', hint: 'သင်တန်းများ ရှာဖွေရန်', icon: 'school-outline' },
  { value: 'provider', label: 'သင်တန်းပေးသူ', hint: 'သင်တန်းများ တင်ရန်', icon: 'easel-outline' },
];

export function AuthScreen({ children }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 16) + 28, paddingBottom: Math.max(insets.bottom, 16) + 20 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.brand}>
          <View style={styles.logo}><Ionicons name="sparkles" size={26} color="#C4622D" /></View>
          <Text style={styles.brandName}>Loop Local</Text>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function AuthField({ label, value, onChangeText, placeholder, secure, keyboardType, autoCapitalize = 'sentences' }) {
  const [hidden, setHidden] = useState(Boolean(secure));
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9AA0AE"
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          style={styles.input}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((current) => !current)} hitSlop={8} accessibilityLabel={hidden ? 'စကားဝှက် ပြရန်' : 'စကားဝှက် ဖျောက်ရန်'}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color="#8B91A1" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function RolePicker({ value, onChange }) {
  return (
    <View style={styles.roles}>
      {accountRoles.map((role) => {
        const selected = value === role.value;
        return (
          <Pressable key={role.value} accessibilityRole="button" accessibilityLabel={role.label} onPress={() => onChange(role.value)} style={[styles.role, selected && styles.roleSelected]}>
            <Ionicons name={role.icon} size={22} color={selected ? '#C4622D' : '#8B91A1'} />
            <Text style={[styles.roleLabel, selected && styles.roleLabelSelected]}>{role.label}</Text>
            <Text style={styles.roleHint}>{role.hint}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function AuthButton({ label, onPress, loading = false, loadingLabel }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ busy: loading, disabled: loading }} onPress={onPress} disabled={loading} style={[styles.button, loading && styles.buttonBusy]}>
      {loading ? <View style={styles.buttonLoading}><ActivityIndicator color="#fff" /><Text style={styles.buttonText}>{loadingLabel || label}</Text></View> : <Text style={styles.buttonText}>{label}</Text>}
    </Pressable>
  );
}

export function AuthSwitch({ prompt, action, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={action} onPress={onPress} style={styles.switchRow}>
      <Text style={styles.switchPrompt}>{prompt} </Text>
      <Text style={styles.switchAction}>{action}</Text>
    </Pressable>
  );
}

export function AuthError({ message }) {
  if (!message) return null;
  return <Text style={styles.error}>{message}</Text>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF6F2' },
  content: { flexGrow: 1, paddingHorizontal: 22, width: '100%', maxWidth: 480, alignSelf: 'center' },
  brand: { alignItems: 'center', marginBottom: 28 },
  logo: { width: 64, height: 64, borderRadius: 22, backgroundColor: '#F8EBE3', alignItems: 'center', justifyContent: 'center' },
  brandName: { marginTop: 12, fontSize: 22, fontWeight: '900', color: '#20243A' },
  field: { marginTop: 14 },
  label: { fontSize: 12, fontWeight: '800', color: '#696F7E', marginBottom: 8 },
  inputRow: { height: 52, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#ECEEF4', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, fontSize: 15, color: '#20243A' },
  roles: { flexDirection: 'row', gap: 10, marginTop: 16 },
  role: { flex: 1, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1.5, borderColor: '#ECEEF4', paddingVertical: 16, paddingHorizontal: 12, alignItems: 'center' },
  roleSelected: { borderColor: '#C4622D', backgroundColor: '#FBF4EF' },
  roleLabel: { marginTop: 8, fontSize: 13, fontWeight: '800', color: '#3A4054', textAlign: 'center' },
  roleLabelSelected: { color: '#C4622D' },
  roleHint: { marginTop: 4, fontSize: 11, color: '#8B91A1', textAlign: 'center', lineHeight: 16 },
  button: { height: 54, borderRadius: 16, backgroundColor: '#C4622D', alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  buttonBusy: { opacity: 0.75 },
  buttonLoading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  switchRow: { marginTop: 18, flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  switchPrompt: { color: '#7A8090', fontSize: 13 },
  switchAction: { color: '#C4622D', fontSize: 13, fontWeight: '800' },
  error: { marginTop: 14, color: '#D14343', fontSize: 13, fontWeight: '700', lineHeight: 18 },
});
