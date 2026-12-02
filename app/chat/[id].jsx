import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getConversationMessages } from '../../src/api/api';
import { useAuth } from '../../src/context/AuthContext';
import { useChatSocket } from '../../src/hooks/useChatSocket';

const emojiPattern = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D\u{1F1E6}-\u{1F1FF}\u20E3]/u;

function addUniqueMessage(current, message) {
  if (current.some((item) => item.id === message.id)) return current;
  return [...current, message];
}

function mergeMessages(current, received) {
  const ids = new Set(received.map((message) => message.id));
  return [...received, ...current.filter((message) => !ids.has(message.id))];
}

export default function ChatConversationScreen() {
  const { id, name, postTitle } = useLocalSearchParams();
  const conversationId = Array.isArray(id) ? id[0] : id;
  const otherName = Array.isArray(name) ? name[0] : name;
  const classTitle = Array.isArray(postTitle) ? postTitle[0] : postTitle;
  const insets = useSafeAreaInsets();
  const { token, user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [emojiError, setEmojiError] = useState(false);
  const scrollRef = useRef(null);
  const pendingMessages = useRef(new Map());
  const socketSendRef = useRef(null);

  const loadMessages = useCallback(async () => {
    const result = await getConversationMessages(token, conversationId);
    if (!result?.ok || !Array.isArray(result.messages)) {
      setError(result?.error || 'စာတိုများကို ဖွင့်၍ မရပါ။');
      setLoading(false);
      return;
    }
    setMessages((current) => mergeMessages(current, result.messages));
    setError('');
    setLoading(false);
  }, [conversationId, token]);

  const handleSocketEvent = useCallback((event) => {
    if (event.type === 'authenticated') {
      setError('');
      pendingMessages.current.forEach((packet) => socketSendRef.current?.(packet));
      return;
    }
    if (event.type === 'connection-error') {
      setError('စာတိုဆာဗာနှင့် ချိတ်ဆက်နေသည်။');
      return;
    }
    if (event.type === 'error') {
      const pending = pendingMessages.current.get(event.clientMessageId);
      if (pending) {
        pendingMessages.current.delete(event.clientMessageId);
        setDraft(pending.text);
        setMessages((current) => current.filter((item) => item.id !== `pending-${event.clientMessageId}`));
      }
      setSending(false);
      setError(event.message || 'စာတိုပို့၍ မရပါ။');
      return;
    }
    if (event.type !== 'message' && event.type !== 'sent') return;
    const message = event.message;
    if (!message || String(message.conversationId) !== String(conversationId)) return;

    if (event.type === 'sent') {
      pendingMessages.current.delete(event.clientMessageId);
      setSending(false);
      setMessages((current) => [
        ...current.filter((item) => item.id !== message.id && item.id !== `pending-${event.clientMessageId}`),
        message,
      ].sort((left, right) => String(left.id).localeCompare(String(right.id), undefined, { numeric: true })));
      return;
    }
    setMessages((current) => addUniqueMessage(current, message));
  }, [conversationId]);

  const socket = useChatSocket(token, handleSocketEvent);
  useEffect(() => {
    socketSendRef.current = socket.send;
    return () => { socketSendRef.current = null; };
  }, [socket.send]);

  useEffect(() => {
    const timer = setTimeout(loadMessages, 0);
    return () => clearTimeout(timer);
  }, [loadMessages]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  const sendDisabled = !draft.trim() || sending || !socket.connected;
  const sendMessage = () => {
    const text = draft.trim();
    if (!text || sending || !socket.connected) return;
    if (emojiPattern.test(text)) {
      setEmojiError(true);
      return;
    }
    const clientMessageId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    const packet = { type: 'send', conversationId, clientMessageId, text };
    const accepted = socket.send(packet);
    if (!accepted) {
      setError('စာတိုဆာဗာနှင့် ချိတ်ဆက်၍ မရပါ။');
      return;
    }
    pendingMessages.current.set(clientMessageId, packet);
    setMessages((current) => [...current, {
      id: `pending-${clientMessageId}`,
      conversationId: String(conversationId),
      senderId: String(user?.id),
      text,
      createdAt: new Date().toISOString(),
    }]);
    setDraft('');
    setEmojiError(false);
    setError('');
    setSending(true);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="နောက်သို့">
          <Ionicons name="chevron-back" size={23} color="#33384A" />
        </Pressable>
        <View style={styles.headerText}>
          <Text numberOfLines={1} style={styles.name}>{otherName || 'သင်တန်းပေးသူ'}</Text>
          <Text numberOfLines={1} style={styles.postTitle}>{classTitle || 'သင်တန်း'}</Text>
        </View>
        <View style={[styles.connectionDot, socket.connected && styles.connectionDotOnline]} />
      </View>
      <ScrollView
        ref={scrollRef}
        style={styles.messageScroll}
        contentContainerStyle={[styles.messageList, { paddingBottom: 18 }]}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
      >
        {loading ? <ActivityIndicator color="#C4622D" style={styles.loader} /> : null}
        {!loading && messages.length === 0 ? <Text style={styles.empty}>စာတိုဖြင့် စကားစတင်ပါ။</Text> : null}
        {messages.map((message) => {
          const own = String(message.senderId) === String(user?.id);
          const pending = message.id.startsWith('pending-');
          return (
            <View key={message.id} style={[styles.messageRow, own && styles.messageRowOwn]}>
              <View style={[styles.bubble, own ? styles.bubbleOwn : styles.bubbleOther]}>
                <Text selectable style={[styles.messageText, own && styles.messageTextOwn]}>{message.text}</Text>
                {pending ? <Text style={styles.pendingText}>ပို့နေသည်</Text> : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={[styles.composerWrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <TextInput
          value={draft}
          onChangeText={(value) => {
            setDraft(value);
            if (!emojiPattern.test(value)) setEmojiError(false);
          }}
          placeholder="စာတိုရေးရန်..."
          placeholderTextColor="#9AA0AE"
          style={styles.input}
          multiline
          maxLength={1000}
          editable={socket.connected && !sending}
          accessibilityLabel="စာတိုရေးရန်"
        />
        <Pressable onPress={sendMessage} disabled={sendDisabled} style={[styles.send, sendDisabled && styles.sendDisabled]} accessibilityRole="button" accessibilityLabel="စာတိုပို့ရန်">
          <Ionicons name="send" size={18} color="#fff" />
        </Pressable>
      </View>
      <Text style={styles.composerHint}>{emojiError ? 'အီမိုဂျီမပါသော စာသားကိုသာ ပို့နိုင်ပါသည်။' : socket.connected ? 'စာသားမက်ဆေ့ချ်သာ ပို့နိုင်ပါသည်။ ဖိုင်နှင့် ဓာတ်ပုံ မပို့နိုင်ပါ။' : 'စာတိုဆာဗာနှင့် ချိတ်ဆက်နေသည်။'}</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FBF6F2' },
  header: { minHeight: 66, paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#ECEEF4', flexDirection: 'row', alignItems: 'center', gap: 11 },
  back: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  name: { color: '#20243A', fontWeight: '900', fontSize: 15 },
  postTitle: { color: '#C4622D', fontSize: 11, marginTop: 2 },
  connectionDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#ADB2BD' },
  connectionDotOnline: { backgroundColor: '#12A889' },
  messageScroll: { flex: 1 },
  messageList: { paddingHorizontal: 15, paddingTop: 17, flexGrow: 1, justifyContent: 'flex-end' },
  loader: { marginVertical: 20 },
  empty: { alignSelf: 'center', color: '#858B99', fontSize: 13, marginVertical: 22 },
  messageRow: { width: '100%', flexDirection: 'row', justifyContent: 'flex-start', marginBottom: 9 },
  messageRowOwn: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '84%', borderRadius: 17, paddingHorizontal: 13, paddingVertical: 9 },
  bubbleOther: { backgroundColor: '#fff', borderBottomLeftRadius: 5 },
  bubbleOwn: { backgroundColor: '#C4622D', borderBottomRightRadius: 5 },
  messageText: { color: '#30364A', fontSize: 14, lineHeight: 20 },
  messageTextOwn: { color: '#fff' },
  pendingText: { color: '#FCE3D7', fontSize: 9, marginTop: 4, textAlign: 'right' },
  error: { color: '#BA3D3D', fontSize: 11, paddingHorizontal: 16, paddingBottom: 5 },
  composerWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, paddingHorizontal: 14, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#ECEEF4', backgroundColor: '#FBF6F2' },
  input: { flex: 1, maxHeight: 120, minHeight: 45, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#E8EAF0', paddingHorizontal: 13, paddingTop: 11, paddingBottom: 10, color: '#20243A', fontSize: 14 },
  send: { width: 45, height: 45, borderRadius: 15, backgroundColor: '#C4622D', alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { opacity: 0.42 },
  composerHint: { backgroundColor: '#FBF6F2', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8, color: '#858B99', fontSize: 10 },
});
