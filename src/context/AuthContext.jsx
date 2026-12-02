import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { login as loginRequest, signup as signupRequest, updateProfile } from '../api/api';

const AuthContext = createContext(null);

function flagOn(value) {
  return value === true || value === 1 || value === '1';
}

function toSession(account) {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    photoUri: account.photoUri ?? account.ownerPhoto ?? null,
    providerType: account.providerType ?? account.provider_type ?? null,
    bluemark: flagOn(account.bluemark),
    bannedUntil: account.bannedUntil ?? account.banned_until ?? null,
  };
}

export function isProviderBanned(user) {
  if (!user?.bannedUntil) return false;
  const parsed = new Date(String(user.bannedUntil).replace(' ', 'T'));
  return !Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now();
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const signUp = useCallback(async ({ name, email, password, role, proofs, license, ownerPhoto, providerType }) => {
    const result = await signupRequest({ name: name.trim(), email, password, role, proofs, license, ownerPhoto, providerType });
    if (!result?.ok || !result.user) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    setToken(result.token);
    setUser(toSession({ ...result.user, providerType: result.user.providerType ?? providerType, photoUri: result.user.photoUri ?? ownerPhoto?.uri }));
    return { ok: true };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const result = await loginRequest({ email, password });
    if (!result?.ok || !result.user) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    setToken(result.token);
    setUser(toSession(result.user));
    return { ok: true };
  }, []);

  const updatePhoto = useCallback(async (photoUri) => {
    if (!token) return { ok: false, error: 'အကောင့်ဝင်ထားရန် လိုအပ်ပါသည်။' };
    const result = await updateProfile(token, { photoUri });
    if (!result?.ok || !result.user) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    setUser(toSession(result.user));
    return { ok: true };
  }, [token]);

  const changePassword = useCallback(async ({ currentPassword, nextPassword }) => {
    if (!token) return { ok: false, error: 'အကောင့်ဝင်ထားရန် လိုအပ်ပါသည်။' };
    if (nextPassword.length < 6) {
      return { ok: false, error: 'စကားဝှက်အသစ်သည် အနည်းဆုံး စာလုံး ၆ လုံး ရှိရပါမည်။' };
    }
    const result = await updateProfile(token, { currentPassword, nextPassword });
    if (!result?.ok) {
      return { ok: false, error: result?.error || 'ဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။' };
    }
    return { ok: true };
  }, [token]);

  const signOut = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, signUp, signIn, signOut, updatePhoto, changePassword }),
    [user, token, signUp, signIn, signOut, updatePhoto, changePassword],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
