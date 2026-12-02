import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { registerPushToken } from '../api/api';
import { useAuth } from '../context/AuthContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function notificationTarget(response) {
  const data = response?.notification?.request?.content?.data;
  if (!data || !/^\d+$/.test(String(data.conversationId || ''))) return null;
  return {
    id: String(data.conversationId),
    name: typeof data.senderName === 'string' ? data.senderName : '',
    postTitle: typeof data.postTitle === 'string' ? data.postTitle : '',
  };
}

export function PushNotificationBridge() {
  const { token, user } = useAuth();
  const userRef = useRef(user);
  const pendingTarget = useRef(null);

  useEffect(() => {
    userRef.current = user;
    if (user && pendingTarget.current) {
      router.push({ pathname: '/chat/[id]', params: pendingTarget.current });
      pendingTarget.current = null;
      Notifications.clearLastNotificationResponse();
    }
  }, [user]);

  useEffect(() => {
    const openConversation = (response) => {
      const target = notificationTarget(response);
      if (!target) return;
      if (!userRef.current) {
        pendingTarget.current = target;
        return;
      }
      router.push({ pathname: '/chat/[id]', params: target });
      Notifications.clearLastNotificationResponse();
    };

    openConversation(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(openConversation);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!token || Platform.OS === 'web') return undefined;
    let active = true;

    const register = async () => {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
      if (typeof projectId !== 'string' || projectId.length < 10) return;

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('messages', {
          name: 'Messages',
          importance: AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 180, 250],
          sound: 'default',
        });
      }

      const existing = await Notifications.getPermissionsAsync();
      const permission = existing.status === 'granted'
        ? existing
        : await Notifications.requestPermissionsAsync();
      if (permission.status !== 'granted' || !active) return;

      const pushToken = await Notifications.getExpoPushTokenAsync({ projectId });
      if (active && pushToken.data) {
        await registerPushToken(token, pushToken.data, Platform.OS);
      }
    };

    register().catch(() => {});
    return () => { active = false; };
  }, [token]);

  return null;
}
