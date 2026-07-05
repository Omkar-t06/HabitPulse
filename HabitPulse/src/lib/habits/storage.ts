import * as SQLite from 'expo-sqlite';
import { Habit } from './types';

let db: SQLite.SQLiteDatabase | null = null;
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb() {
  if (db) {
    return db;
  }

  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = (async () => {
    try {
      const database = await SQLite.openDatabaseAsync('habits.db');
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS habits (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          emoji TEXT NOT NULL,
          frequency TEXT NOT NULL,
          notificationIds TEXT NOT NULL,
          streak INTEGER NOT NULL,
          lastCompletedISO TEXT
        );
      `);

      db = database;
      return database;
    } catch (error) {
      dbPromise = null;
      throw error;
    }
  })();

  return dbPromise;
}

export async function saveHabit(habit: Habit): Promise<void> {
  try {
    const database = await getDb();
    await database.runAsync(
      'INSERT OR REPLACE INTO habits (id, name, emoji, frequency, notificationIds, streak, lastCompletedISO) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        habit.id,
        habit.name,
        habit.emoji,
        JSON.stringify(habit.frequency),
        JSON.stringify(habit.notificationIds),
        habit.streak,
        habit.lastCompletedISO,
      ]
    );
  } catch (error) {
    console.error('Failed to save habit:', error);
    throw error;
  }
}

export async function getHabits(): Promise<Habit[]> {
  try {
    const database = await getDb();
    const allRows = await database.getAllAsync('SELECT * FROM habits');

    return allRows.map((row: any) => ({
      id: row.id,
      name: row.name,
      emoji: row.emoji,
      frequency: JSON.parse(row.frequency),
      notificationIds: JSON.parse(row.notificationIds),
      streak: row.streak,
      lastCompletedISO: row.lastCompletedISO,
    }));
  } catch (error) {
    console.error('Failed to load habits:', error);
    return [];
  }
}

export async function getHabit(id: string): Promise<Habit | null> {
  try {
    const database = await getDb();
    const row: any = await database.getFirstAsync('SELECT * FROM habits WHERE id = ?', [id]);

    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      emoji: row.emoji,
      frequency: JSON.parse(row.frequency),
      notificationIds: JSON.parse(row.notificationIds),
      streak: row.streak,
      lastCompletedISO: row.lastCompletedISO,
    };
  } catch (error) {
    console.error('Failed to load habit:', error);
    return null;
  }
}

export async function deleteHabit(id: string): Promise<void> {
  try {
    const database = await getDb();
    await database.runAsync('DELETE FROM habits WHERE id = ?', [id]);
  } catch (error) {
    console.error('Failed to delete habit:', error);
    throw error;
  }
}
