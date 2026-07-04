import { useState, useEffect, useCallback } from 'react';
import { Habit } from '../lib/habits/types';
import * as storage from '../lib/habits/storage';
import { scheduleHabitReminders, cancelHabitReminders } from '../lib/notifications/schedule';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHabits = useCallback(async () => {
    try {
      setLoading(true);
      const data = await storage.getHabits();
      setHabits(data);
    } catch (error) {
      console.error('Failed to load habits:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  const addHabit = async (habit: Omit<Habit, 'id' | 'notificationIds' | 'streak' | 'lastCompletedISO'>) => {
    const newHabit: Habit = {
      ...habit,
      id: Math.random().toString(36).substring(2, 15),
      notificationIds: [],
      streak: 0,
      lastCompletedISO: null,
    };

    // Schedule notifications and get IDs
    const notificationIds = await scheduleHabitReminders(newHabit);
    newHabit.notificationIds = notificationIds;

    await storage.saveHabit(newHabit);
    await loadHabits();
  };

  const updateHabit = async (updatedHabit: Habit) => {
    // Cancel old notifications
    await cancelHabitReminders(updatedHabit.notificationIds);

    // Schedule new notifications
    const newNotificationIds = await scheduleHabitReminders(updatedHabit);
    updatedHabit.notificationIds = newNotificationIds;

    await storage.saveHabit(updatedHabit);
    await loadHabits();
  };

  const deleteHabit = async (habit: Habit) => {
    await cancelHabitReminders(habit.notificationIds);
    await storage.deleteHabit(habit.id);
    await loadHabits();
  };

  const markHabitDone = async (habit: Habit) => {
    const today = new Date().toISOString().split('T')[0];
    const lastCompleted = habit.lastCompletedISO ? habit.lastCompletedISO.split('T')[0] : null;

    if (lastCompleted === today) {
      // Already done today
      return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = habit.streak;
    if (lastCompleted === yesterdayStr) {
      // Continued streak
      newStreak += 1;
    } else {
      // Missed a day or first time
      newStreak = 1;
    }

    const updatedHabit = {
      ...habit,
      streak: newStreak,
      lastCompletedISO: new Date().toISOString(),
    };

    await storage.saveHabit(updatedHabit);
    await loadHabits();
  };

  return {
    habits,
    loading,
    addHabit,
    updateHabit,
    deleteHabit,
    markHabitDone,
    refresh: loadHabits,
  };
}
