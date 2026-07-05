import { useState, useEffect, useCallback } from 'react';
import { Habit } from '../lib/habits/types';
import * as storage from '../lib/habits/storage';
import { scheduleHabitReminders, cancelHabitReminders } from '../lib/notifications/schedule';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHabits = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const data = await storage.getHabits();
      setHabits(data);
    } catch (error) {
      console.error('Failed to load habits:', error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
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
    setHabits((currentHabits) => currentHabits.filter((item) => item.id !== habit.id));

    try {
      await cancelHabitReminders(habit.notificationIds);
      await storage.deleteHabit(habit.id);
      await loadHabits(false);
    } catch (error) {
      console.error('Failed to delete habit:', error);
      await loadHabits(false);
    }
  };

  const markHabitDone = async (habit: Habit) => {
    const today = new Date().toISOString().split('T')[0];
    const lastCompleted = habit.lastCompletedISO ? habit.lastCompletedISO.split('T')[0] : null;
    const isDoneToday = lastCompleted === today;

    let updatedHabit: Habit;

    if (isDoneToday) {
      updatedHabit = {
        ...habit,
        streak: Math.max(0, habit.streak - 1),
        lastCompletedISO: null,
      };
    } else {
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

      updatedHabit = {
        ...habit,
        streak: newStreak,
        lastCompletedISO: new Date().toISOString(),
      };
    }

    setHabits((currentHabits) => currentHabits.map((item) => (item.id === habit.id ? updatedHabit : item)));

    try {
      await storage.saveHabit(updatedHabit);
      await loadHabits(false);
    } catch (error) {
      console.error('Failed to update habit status:', error);
      await loadHabits(false);
    }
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
