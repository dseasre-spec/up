import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { CategoryKey } from '../constants/colors';

/**
 * Set up the global notification handler and deep-link routing.
 * Call this once at the root layout level.
 */
export function useNotificationSetup() {
  const router = useRouter();
  const responseListener = useRef<Notifications.EventSubscription>();
  const notificationListener = useRef<Notifications.EventSubscription>();

  useEffect(() => {
    // Listen for foreground notifications
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('[Notification received]', notification.request.content.title);
    });

    // Listen for taps on notifications
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data as { category?: CategoryKey; noteId?: string };
      if (data.noteId) {
        router.push(`/note/${data.noteId}`);
      } else if (data.category === 'fire') {
        router.push('/fire');
      } else if (data.category) {
        const tabMap: Record<string, string> = {
          every: '/(tabs)/every',
          ideas: '/(tabs)/ideas',
          notes: '/(tabs)/notes',
        };
        if (tabMap[data.category]) router.push(tabMap[data.category] as any);
      }
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);
}

/**
 * Schedule a one-time notification for a specific note.
 */
export async function scheduleNoteNotification(
  noteId: string,
  title: string,
  body: string,
  category: CategoryKey,
  triggerDate: Date,
): Promise<string> {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: { noteId, category },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });
  return id;
}

/**
 * Cancel a previously scheduled note notification.
 */
export async function cancelNoteNotification(notificationId: string) {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
