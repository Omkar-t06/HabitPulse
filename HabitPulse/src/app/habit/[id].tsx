import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useHabits } from '../../hooks/use-habits';
import { useEffect, useState } from 'react';
import { Habit } from '../../lib/habits/types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function HabitDetail() {
  const { id } = useLocalSearchParams();
  const { habits, deleteHabit } = useHabits();
  const router = useRouter();
  const [habit, setHabit] = useState<Habit | null>(null);

  useEffect(() => {
    const found = habits.find(h => h.id === id);
    if (found) setHabit(found);
  }, [id, habits]);

  if (!habit) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Habit not found.</Text>
      </View>
    );
  }

  const handleDelete = () => {
    deleteHabit(habit);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header Navigation */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Habit Insights</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {/* Massive Hero Badge */}
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>{habit.emoji}</Text>
        </View>

        <Text style={styles.name}>{habit.name}</Text>

        {/* Streak Indicator */}
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>⚡️ {habit.streak} Day Streak</Text>
        </View>

        {/* Stats & Information Grid Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Frequency</Text>
            <Text style={styles.infoValue}>
              {habit.frequency.kind === 'daily' ? 'Daily' : 'Weekly'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Reminder Window</Text>
            {/* Kept on a single line to ensure no hidden newline string fragments break layout rules */}
            <Text style={styles.infoValue}>
              {`${String(habit.frequency.hour).padStart(2, '0')}:${String(habit.frequency.minute).padStart(2, '0')}`}
            </Text>
          </View>
        </View>

        {/* Action Elements */}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={18} color="#EF4444" style={{ marginRight: 6 }} />
          <Text style={styles.deleteButtonText}>Delete Habit</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A'
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  errorText: {
    color: '#94A3B8',
    fontSize: 16
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155'
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2
  },
  content: {
    padding: 24,
    alignItems: 'center'
  },
  iconContainer: {
    width: 110,
    height: 110,
    borderRadius: 32,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#00F5D4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
  },
  emoji: {
    fontSize: 52
  },
  name: {
    color: '#F8FAFC',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.5
  },
  streakBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)'
  },
  streakText: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '700'
  },
  infoCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#334155'
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16
  },
  infoLabel: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '500'
  },
  infoValue: {
    color: '#00F5D4',
    fontSize: 15,
    fontWeight: '700'
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    width: '100%'
  },
  deleteButton: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row'
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '700'
  }
});