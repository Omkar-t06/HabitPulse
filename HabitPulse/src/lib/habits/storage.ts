import * as SQLite from 'expo-sqlite';
import { Habit } from './types';

let db: SQLite.SQLiteDatabase | null = null;

async function getDb() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('habits.db');
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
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
  }
  return db;
}

export async function saveHabit(habit: Habit): Promise<void> {
  const db = await getDb();
  await db.runAsync(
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
}

export async function getHabits(): Promise<Habit[]> {
  const db = await getDb();
  const allRows = await db.getAllAsync('SELECT * FROM habits');

  return allRows.map((row: any) => ({
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    frequency: JSON.parse(row.frequency),
    notificationIds: JSON.parse(row.notificationIds),
    streak: row.streak,
    lastCompletedISO: row.lastCompletedISO,
  }));
}

export async function getHabit(id: string): Promise<Habit | null> {
  const db = await getDb();
  const row: any = await db.getFirstAsync('SELECT * FROM habits WHERE id = ?', [id]);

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
}

export async function deleteHabit(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM habits WHERE id = ?', [id]);
}
