// Notification Service — Push notifications, in-app alerts, emergency broadcasts
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { doc, setDoc, collection, query, where, getDocs, updateDoc, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { AppNotification, NotificationType, ApiResponse } from '../types';
import { generateId } from '../utils/helpers';

// ─── Setup ────────────────────────────────────────────────────────────────────

export async function setupNotifications(): Promise<ApiResponse<string>> {
  try {
    // Configure notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    // Request permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return { success: false, error: 'Notification permission denied' };
    }

    // Get push token
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID || 'your-project-id',
    });

    // Set up Android notification channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('emergency', {
        name: 'Emergency Alerts',
        description: 'Critical emergency notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 200, 500, 200, 500],
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });

      await Notifications.setNotificationChannelAsync('updates', {
        name: 'Status Updates',
        description: 'Emergency status updates',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250],
        sound: 'default',
      });
    }

    return { success: true, data: tokenData.data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Send Emergency Push Notification ─────────────────────────────────────────

export async function sendEmergencyPush(
  recipientTokens: string[],
  incidentId: string,
  userName: string,
  userLocation: string
): Promise<ApiResponse<void>> {
  try {
    // In production: call your backend API endpoint
    // The backend uses Firebase Admin SDK to send to all tokens
    // POST /api/notifications/emergency
    const payload = {
      to: recipientTokens,
      title: `🚨 EMERGENCY — ${userName}`,
      body: `${userName} needs help! Location: ${userLocation}. Tap to view.`,
      data: {
        type: 'emergency_alert',
        incidentId,
        sound: 'default',
        priority: 'high',
      },
      channelId: 'emergency',
    };

    // Simulated — in production, send via your server
    console.log('[NotificationService] Emergency push payload:', payload);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Send Status Update Notification ──────────────────────────────────────────

export async function sendStatusUpdate(
  userId: string,
  incidentId: string,
  status: string
): Promise<ApiResponse<void>> {
  try {
    const title = status === 'responding'
      ? 'Help is on the way'
      : status === 'resolved'
      ? 'Emergency resolved'
      : 'Emergency status updated';

    const body = status === 'responding'
      ? 'A responder is heading to your location.'
      : status === 'resolved'
      ? 'The emergency has been marked as resolved.'
      : `Status: ${status}`;

    await createInAppNotification(userId, 'emergency_alert', title, body, incidentId);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── In-App Notifications ─────────────────────────────────────────────────────

export async function createInAppNotification(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  incidentId?: string,
  data?: Record<string, unknown>
): Promise<ApiResponse<AppNotification>> {
  try {
    const notification: AppNotification = {
      id: generateId(),
      userId,
      type,
      title,
      body,
      incidentId,
      data,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'notifications', notification.id), notification);

    // Show local notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { incidentId, type },
      },
      trigger: null, // immediate
    });

    return { success: true, data: notification };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get User Notifications ───────────────────────────────────────────────────

export async function getUserNotifications(
  userId: string,
  limit: number = 50
): Promise<ApiResponse<AppNotification[]>> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    const notifications = snapshot.docs
      .slice(0, limit)
      .map((d) => d.data() as AppNotification);
    return { success: true, data: notifications };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Mark Notification Read ───────────────────────────────────────────────────

export async function markNotificationRead(
  notificationId: string
): Promise<ApiResponse<void>> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Mark All Read ────────────────────────────────────────────────────────────

export async function markAllNotificationsRead(
  userId: string
): Promise<ApiResponse<void>> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('isRead', '==', false)
    );
    const snapshot = await getDocs(q);
    const promises = snapshot.docs.map((d) =>
      updateDoc(doc(db, 'notifications', d.id), { isRead: true })
    );
    await Promise.all(promises);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
