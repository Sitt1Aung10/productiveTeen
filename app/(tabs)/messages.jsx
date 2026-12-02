import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getConversations } from '../../src/api/api';
import { useAuth } from '../../src/context/AuthContext';
import { useChatSocket } from '../../src/hooks/useChatSocket';

export default function Messages() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadConversations = useCallback(async () => {
    const result = await getConversations(token);
    if (!result?.ok || !Array.isArray(result.conversations)) {
      setError(result?.error || 'စာတိုများကို ဖွင့်၍ မရပါ။');
      setLoading(false);
      return;
    }
    setConversations(result.conversations);
    setError('');
    setLoading(false);
  }, [token]);

  const handleSocketEvent = useCallback((event) => {
    if (event.type === 'message') loadConversations();
  }, [loadConversations]);

  useChatSocket(token, handleSocketEvent);

  useEffect(() => {
    const timer = setTimeout(loadConversations, 0);
    return () => clearTimeout(timer);
  }, [loadConversations]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 22, paddingBottom: insets.bottom + 12 }]}>
      <Text style={styles.title}>စာတိုများ</Text>
      <Text style={styles.subtitle}>သင်တန်းပေးသူနှင့် စာသားဖြင့်သာ ဆက်သွယ်နိုင်ပါသည်။</Text>
      <View style={styles.safetyNote}>
        <Ionicons name="shield-checkmark" size={17} color="#12A889" />
        <Text style={styles.safetyText}>လုံခြုံရေးအတွက် ယုံကြည်ရသော လူကြီးတစ်ဦးနှင့် တိုင်ပင်ပြီးမှ သင်တန်းတက်ရန် စီစဉ်ပါ။</Text>
      </View>
      {loading ? <ActivityIndicator color="#C4622D" style={styles.loader} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!loading && !error && conversations.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="chatbubbles-outline" size={34} color="#C4622D" />
          <Text style={styles.emptyTitle}>စကားဝိုင်း မရှိသေးပါ</Text>
          <Text style={styles.emptyText}>သင်တန်းစာမျက်နှာကို ဖွင့်ပြီး သင်တန်းပေးသူထံ စာပို့နိုင်ပါသည်။</Text>
        </View>
      ) : null}
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {conversations.map((conversation) => (
          <Pressable
            key={conversation.id}
            style={styles.row}
            onPress={() => router.push({
              pathname: '/chat/[id]',
              params: {
                id: conversation.id,
                name: conversation.otherUser.name,
                postTitle: conversation.postTitle,
              },
            })}
            accessibilityRole="button"
          >
            <View style={styles.avatar}><Text style={styles.avatarText}>{conversation.otherUser.name.trim().charAt(0)}</Text></View>
            <View style={styles.rowBody}>
              <View style={styles.rowTitleLine}>
                <Text numberOfLines={1} style={styles.name}>{conversation.otherUser.name}</Text>
                {conversation.unreadCount > 0 ? <Text style={styles.unread}>{conversation.unreadCount}</Text> : null}
              </View>
              <Text numberOfLines={1} style={styles.postTitle}>{conversation.postTitle}</Text>
              <Text numberOfLines={1} style={styles.preview}>{conversation.lastMessage || 'စာတိုပို့ရန် နှိပ်ပါ'}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9AA0AE" />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF6F2', paddingHorizontal: 20 },
  title: { fontSize: 24, fontWeight: '900', color: '#20243A' },
  subtitle: { color: '#858B99', fontSize: 13, marginTop: 5 },
  safetyNote: { marginTop: 16, backgroundColor: '#fff', padding: 13, borderRadius: 15, flexDirection: 'row', gap: 9, alignItems: 'flex-start' },
  safetyText: { flex: 1, color: '#747B8A', fontSize: 12, lineHeight: 18 },
  loader: { marginTop: 28 },
  error: { color: '#BA3D3D', marginTop: 20, textAlign: 'center' },
  empty: { alignItems: 'center', marginTop: 55, paddingHorizontal: 22 },
  emptyTitle: { marginTop: 10, color: '#20243A', fontSize: 16, fontWeight: '800' },
  emptyText: { marginTop: 5, color: '#858B99', textAlign: 'center', lineHeight: 19, fontSize: 12 },
  list: { paddingTop: 14, paddingBottom: 22 },
  row: { minHeight: 80, backgroundColor: '#fff', borderColor: '#ECEEF4', borderWidth: 1, borderRadius: 16, padding: 12, marginBottom: 9, flexDirection: 'row', gap: 11, alignItems: 'center' },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#F8EBE3', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#C4622D', fontWeight: '900', fontSize: 17 },
  rowBody: { flex: 1 },
  rowTitleLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { flex: 1, color: '#20243A', fontWeight: '800', fontSize: 14 },
  postTitle: { color: '#C4622D', fontSize: 11, fontWeight: '700', marginTop: 3 },
  preview: { color: '#858B99', fontSize: 12, marginTop: 4 },
  unread: { overflow: 'hidden', minWidth: 20, textAlign: 'center', color: '#fff', backgroundColor: '#C4622D', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, fontSize: 10, fontWeight: '800' },
});
