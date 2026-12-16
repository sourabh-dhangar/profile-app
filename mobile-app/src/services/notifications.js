import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

// Configure how notifications behave when the app IS in the foreground:
// We suppress the OS alert when foregrounded because we show our rich in-app popup banner,
// while background / killed apps automatically show the OS notification tray alert.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldShowBanner: false,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Request notification permissions, configure Android notification channel,
 * and return the Expo Push Token (or null on simulator / denied permission).
 */
export async function registerForPushNotificationsAsync() {
  try {
    if (Platform.OS === 'web') return null;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'ProfileGO Notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#10b981',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });
    }

    if (!Device.isDevice) {
      console.log('[Push] Physical device required for push notifications');
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('[Push] Notification permission denied');
      return null;
    }

    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ||
      Constants?.easConfig?.projectId ||
      '30f6aae6-d096-4eca-b57f-2426d6dde05e';

    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    return tokenData?.data || null;
  } catch (err) {
    console.log('[Push] Registration error:', err?.message || err);
    return null;
  }
}

export async function updateAppBadgeCount(count) {
  try {
    if (Platform.OS === 'web') return;
    await Notifications.setBadgeCountAsync(Math.max(0, Number(count) || 0));
  } catch {}
}

export { Notifications };
