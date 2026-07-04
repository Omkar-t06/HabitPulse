import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { usePushNotifications } from '../hooks/use-push-notifications';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PushTab() {
  const { expoPushToken } = usePushNotifications();
  const [loading, setLoading] = useState(false);

  const copyToClipboard = async () => {
    if (expoPushToken) {
      await Clipboard.setStringAsync(expoPushToken);
      alert('Token copied to clipboard!');
    }
  };

  const testLocalPush = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Test Local Notification 🔔",
        body: "This is a local test of the notification system.",
        data: { screen: '/habit/[id]', habitId: 'test-id' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2
      },
    });
  };

  const testRemotePush = async () => {
    if (!expoPushToken) {
      alert("No push token available to send to the backend.");
      return;
    }
    setLoading(true);
    try {
      const baseUrl = process.env.EXPO_PUBLIC_BACKEND_URL || (Platform.OS === 'android' ? 'http://10.167.237.88:8000' : 'http://localhost:8000');
      const backendUrl = `${baseUrl}/api/push/send`;

      const res = await fetch(backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokens: [expoPushToken],
          title: 'Hello from the Express Backend! 🚀',
          body: 'This is a real remote push notification sent via the Expo Server SDK.',
          data: { screen: '/habit/[id]', habitId: 'remote-test-id' }
        })
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to send');
      }
      alert('Push notification requested from backend!');
    } catch (err: any) {
      alert(`Backend push failed: ${err.message}. Make sure your Express server is running.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Push Notifications</Text>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Token Management Card */}
        <View style={styles.card}>
          <Text style={styles.label}>Your Expo Push Token</Text>
          <View style={styles.tokenRow}>
            <Text style={styles.tokenText} numberOfLines={1} ellipsizeMode="middle">
              {expoPushToken || 'Fetching token...'}
            </Text>
            <TouchableOpacity
              style={styles.copyButton}
              onPress={copyToClipboard}
              activeOpacity={0.7}
            >
              <Text style={styles.copyButtonText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Action Controls Card */}
        <View style={styles.card}>
          <Text style={styles.label}>Test Notifications</Text>
          <Text style={styles.subtext}>
            Test the local scheduling logic or simulate a server-side push notification request.
          </Text>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={testLocalPush}
            activeOpacity={0.8}
          >
            <Ionicons name="phone-portrait-outline" size={20} color="#0F172A" style={styles.btnIcon} />
            <Text style={styles.actionButtonText}>Send Test Local Push</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={testRemotePush}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Ionicons name="cloud-upload-outline" size={20} color="#00F5D4" style={styles.btnIcon} />
            <Text style={[styles.actionButtonText, styles.actionButtonSecondaryText]}>
              {loading ? 'Sending...' : 'Trigger Express Backend Push'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Informative Diagnostics Card */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={22} color="#38BDF8" style={{ marginBottom: 10 }} />
          <Text style={styles.infoLabel}>System Details</Text>
          <Text style={styles.infoText}>
            Use this token with your backend server to send push notifications to this device. Remember to use a physical device for actual push notifications as Expo Go does not fully support them.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A'
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F8FAFC',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 10,
    letterSpacing: -0.5
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 100 // Safe layout clearing for absolute bottom tabs
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155'
  },
  label: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.2
  },
  subtext: {
    color: '#94A3B8',
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#334155'
  },
  tokenText: {
    flex: 1,
    color: '#64748B',
    marginRight: 12,
    fontSize: 14,
    fontWeight: '500',
    paddingLeft: 4
  },
  copyButton: {
    backgroundColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10
  },
  copyButtonText: {
    color: '#F1F5F9',
    fontWeight: '700',
    fontSize: 14
  },
  actionButton: {
    backgroundColor: '#00F5D4', // Primary Accent (Neon Teal)
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12
  },
  actionButtonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#334155'
  },
  actionButtonText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 16
  },
  actionButtonSecondaryText: {
    color: '#00F5D4'
  },
  btnIcon: {
    marginRight: 8
  },
  infoCard: {
    backgroundColor: 'rgba(56, 189, 248, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.15)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16
  },
  infoLabel: {
    color: '#38BDF8',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6
  },
  infoText: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20
  }
});