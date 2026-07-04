import { View, Text, StyleSheet, TouchableOpacity, Linking, ScrollView } from 'react-native';
import { usePushNotifications } from '../hooks/use-push-notifications';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Settings() {
  const { expoPushToken } = usePushNotifications();
  const [permissionStatus, setPermissionStatus] = useState<string>('unknown');

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionStatus(status);
  };

  const openSettings = async () => {
    await Linking.openSettings();
    checkPermissions();
  };

  const copyToClipboard = async () => {
    if (expoPushToken) {
      await Clipboard.setStringAsync(expoPushToken);
      alert('Token copied to clipboard!');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Settings</Text>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Dynamic Warning Alert Card: Rendered when permission is explicitly denied */}
        {permissionStatus !== 'granted' && permissionStatus !== 'unknown' && (
          <View style={styles.deniedCard}>
            <View style={styles.deniedIconContainer}>
              <Ionicons name="notifications-off" size={32} color="#EF4444" />
            </View>
            <Text style={styles.deniedTitle}>Notifications are Off</Text>
            <Text style={styles.deniedSubtext}>
              We need your permission to send you habit reminders and important updates.
            </Text>

            <View style={styles.bulletList}>
              <View style={styles.bulletItem}>
                <Text style={styles.bulletText}>You won't receive reminders</Text>
                <Ionicons name="close-circle" size={18} color="#EF4444" />
              </View>
              <View style={styles.bulletItem}>
                <Text style={styles.bulletText}>No streak nudges</Text>
                <Ionicons name="close-circle" size={18} color="#EF4444" />
              </View>
            </View>

            <TouchableOpacity
              style={styles.openSettingsBtnPrimary}
              onPress={openSettings}
              activeOpacity={0.8}
            >
              <Text style={styles.openSettingsBtnText}>Open Settings</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Configuration Segment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Permission Status</Text>
            <View style={styles.statusBadge}>
              <Text style={[styles.rowValue, permissionStatus === 'granted' ? styles.statusGranted : styles.statusDenied]}>
                {permissionStatus === 'granted' ? 'Granted ✓' : 'Denied ✕'}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.row} onPress={openSettings} activeOpacity={0.7}>
            <Text style={styles.rowLabel}>Open System Settings</Text>
            <Ionicons name="chevron-forward" size={18} color="#64748B" />
          </TouchableOpacity>

          <View style={[styles.row, styles.noBorder]}>
            <Text style={styles.rowLabel}>Quiet Hours</Text>
            <Text style={styles.rowValueMuted}>10:00 PM - 07:00 AM</Text>
          </View>
        </View>

        {/* System Credentials Segment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Push Token Diagnostics</Text>
          <Text style={styles.label}>EXPO PUSH TOKEN</Text>

          <View style={styles.tokenBox}>
            <Text style={styles.tokenText} selectable={true} numberOfLines={1} ellipsizeMode="middle">
              {expoPushToken || 'Fetching secure key...'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.copyButton}
            onPress={copyToClipboard}
            activeOpacity={0.8}
          >
            <Ionicons name="copy-outline" size={18} color="#0F172A" style={{ marginRight: 6 }} />
            <Text style={styles.copyButtonText}>Copy Token</Text>
          </TouchableOpacity>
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
    paddingBottom: 100
  },
  section: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155'
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 6,
    letterSpacing: -0.2
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155'
  },
  noBorder: {
    borderBottomWidth: 0
  },
  rowLabel: {
    color: '#F1F5F9',
    fontSize: 15,
    fontWeight: '500'
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '700'
  },
  rowValueMuted: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '500'
  },
  statusBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155'
  },
  statusGranted: {
    color: '#00F5D4'
  },
  statusDenied: {
    color: '#EF4444'
  },
  label: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 14
  },
  tokenBox: {
    backgroundColor: '#0F172A',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155'
  },
  tokenText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '500'
  },
  copyButton: {
    backgroundColor: '#00F5D4',
    padding: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: 14
  },
  copyButtonText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 15
  },

  // Denied System Panel Layouts
  deniedCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)'
  },
  deniedIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16
  },
  deniedTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
    letterSpacing: -0.2
  },
  deniedSubtext: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20
  },
  bulletList: {
    width: '100%',
    marginBottom: 20
  },
  bulletItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155'
  },
  bulletText: {
    color: '#94A3B8',
    fontSize: 14
  },
  openSettingsBtnPrimary: {
    backgroundColor: '#EF4444',
    width: '100%',
    padding: 14,
    borderRadius: 16,
    alignItems: 'center'
  },
  openSettingsBtnText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700'
  }
});