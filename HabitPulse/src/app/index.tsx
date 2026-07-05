import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useCallback } from 'react';
import { useHabits } from '../hooks/use-habits';
import { useRouter, useFocusEffect } from 'expo-router';
import { Habit } from '../lib/habits/types';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Home() {
  const { habits, loading, markHabitDone, refresh } = useHabits();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#00F5D4" />
      </View>
    );
  }

  const renderHabit = ({ item }: { item: Habit }) => {
    const today = new Date().toISOString().split('T')[0];
    const lastCompleted = item.lastCompletedISO ? item.lastCompletedISO.split('T')[0] : null;
    const isDoneToday = lastCompleted === today;

    const handleCardPress = () => {
      router.push(`/habit/${item.id}`);
    };

    const handleDonePress = (event: any) => {
      event.stopPropagation();
      markHabitDone(item);
    };

    return (
      <TouchableOpacity
        style={styles.habitCard}
        activeOpacity={0.8}
        onPress={handleCardPress}
      >
        <View style={styles.habitInfo}>
          <View style={styles.emojiContainer}>
            <Text style={styles.habitEmoji}>{item.emoji}</Text>
          </View>
          <View>
            <Text style={[styles.habitName, isDoneToday && styles.habitNameDone]}>
              {item.name}
            </Text>
            <Text style={styles.habitStreak}>⚡️ {item.streak} day streak</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.doneButton, isDoneToday && styles.doneButtonActive]}
          activeOpacity={0.7}
          onPress={handleDonePress}
        >
          <Text style={styles.doneButtonText}>{isDoneToday ? '✓' : ''}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Today's Habits</Text>
        <Text style={styles.headerSubtitle}>Consistency is key</Text>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={renderHabit}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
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
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 4,
  },
  list: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  habitCard: {
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  habitInfo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  emojiContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  habitEmoji: {
    fontSize: 24
  },
  habitName: {
    color: '#F1F5F9',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  habitNameDone: {
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  habitStreak: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4
  },
  doneButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonActive: {
    backgroundColor: '#00F5D4',
    borderColor: '#00F5D4',
  },
  doneButtonText: {
    color: '#0F172A',
    fontWeight: '900',
    fontSize: 16
  },
});