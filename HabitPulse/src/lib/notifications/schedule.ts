import * as Notifications from 'expo-notifications';
import { Habit } from '../habits/types';
import { Platform } from 'react-native';

export async function scheduleHabitReminders(habit: Habit): Promise<string[]> {
  const notificationIds: string[] = [];

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    return notificationIds; // Cannot schedule if permissions are denied
  }

  const notificationContent = {
    title: `Time for ${habit.name} ${habit.emoji}`,
    body: 'Tap to log it and keep your streak alive!',
    data: {
      screen: '/habit/[id]',
      habitId: habit.id,
    },
    sound: true,
  };

  if (habit.frequency.kind === 'daily') {
    const id = await Notifications.scheduleNotificationAsync({
      content: notificationContent,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: habit.frequency.hour,
        minute: habit.frequency.minute,
        channelId: Platform.OS === 'android' ? 'habit-reminders' : undefined,
      },
    });
    notificationIds.push(id);
  } else if (habit.frequency.kind === 'weekly') {
    for (const weekday of habit.frequency.weekdays) {
      const id = await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: weekday, // 1 (Sunday) to 7 (Saturday)
          hour: habit.frequency.hour,
          minute: habit.frequency.minute,
          channelId: Platform.OS === 'android' ? 'habit-reminders' : undefined,
        },
      });
      notificationIds.push(id);
    }
  }

  return notificationIds;
}

export async function cancelHabitReminders(notificationIds: string[]): Promise<void> {
  for (const id of notificationIds) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}
