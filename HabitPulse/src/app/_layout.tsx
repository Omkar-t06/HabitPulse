import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { setupNotifications } from '../lib/notifications/setup';
import { usePushNotifications } from '../hooks/use-push-notifications';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

export default function Layout() {
  const router = useRouter();

  // Custom hook to register and listen to push tokens
  usePushNotifications();

  useEffect(() => {
    setupNotifications();

    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      if (data?.screen && data?.habitId) {
        const url = `${data.screen}/${data.habitId}`;
        router.push(url as any);
      }
    });

    return () => subscription.remove();
  }, [router]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#00F5D4',
        tabBarInactiveTintColor: '#64748B',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.3,
          marginBottom: Platform.OS === 'ios' ? 0 : 8,
        },
        tabBarStyle: {
          backgroundColor: '#1E293B',
          borderTopWidth: 0,
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 24 : 16,
          left: 16,
          right: 16,
          borderRadius: 24,
          height: 64,
          marginHorizontal: 8,
          marginBottom: 16,
          paddingBottom: Platform.OS === 'ios' ? 12 : 0,
          borderWidth: 1,
          borderColor: '#334155',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.3,
          shadowRadius: 16,
          elevation: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkbox" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="new"
        options={{
          title: 'New Habit',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="push"
        options={{
          title: 'Push',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />

      {/* Dynamic route hidden completely from the tab bar navigation */}
      <Tabs.Screen
        name="habit/[id]"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}