import CryptoJS from 'crypto-js';
import * as SecureStore from 'expo-secure-store';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

export type HabitInput = {
  title: string;
  subtitle?: string;
  // minutes since midnight representing the daily deadline (e.g. 18:30 => 18*60 + 30)
  deadlineMinutes?: number;
  // timestamp when the habit was completed (optional)
  completedAt?: number | null;
};

export type HabitRecord = HabitInput & {
  id: string;
  createdAt: number;
  updatedAt: number;
};

export type HabitFallbackInput = {
  title: string;
  subtitle?: string;
};

export type HabitFallbackRecord = HabitFallbackInput & {
  id: string;
  habitId: string;
  createdAt: number;
  updatedAt: number;
};

export type HabitStats = {
  totalCount: number;
  completedCount: number;
  fallbackCount: number;
  progress: number;
  streak: number;
};

type EncryptedRow = {
  id: string;
  payload: string;
  createdAt: number;
  updatedAt: number;
};

const DATABASE_NAME = 'habittrack.db';
const SECRET_KEY = 'habittrack.db.encryption-key';
const APP_SCHEMA_VERSION = '2';
const APP_META_SCHEMA_KEY = 'schema_version';

const HABIT_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY NOT NULL,
    payload TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )
`;

const FALLBACK_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS habit_fallbacks (
    id TEXT PRIMARY KEY NOT NULL,
    habit_id TEXT NOT NULL,
    payload TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
  )
`;

const FALLBACK_INDEX_SQL = `
  CREATE INDEX IF NOT EXISTS idx_habit_fallbacks_habit_id
  ON habit_fallbacks (habit_id)
`;

const APP_META_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  )
`;

let databasePromise: Promise<SQLiteDatabase> | null = null;
let secretPromise: Promise<string> | null = null;
let initPromise: Promise<void> | null = null;

function toHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync(DATABASE_NAME);
  }

  return databasePromise;
}

function getRandomBytes(length: number) {
  const bytes = new Uint8Array(length);
  const randomSource = globalThis.crypto as Crypto | undefined;

  if (randomSource && typeof randomSource.getRandomValues === 'function') {
    randomSource.getRandomValues(bytes);
    return bytes;
  }

  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256);
  }

  return bytes;
}

async function getSecretKey() {
  if (!secretPromise) {
    secretPromise = (async () => {
      const existing = await SecureStore.getItemAsync(SECRET_KEY);
      if (existing) {
        return existing;
      }

      const secretBytes = getRandomBytes(32);
      const secret = toHex(secretBytes);
      await SecureStore.setItemAsync(SECRET_KEY, secret);
      return secret;
    })();
  }

  return secretPromise;
}

async function encryptPayload<T>(payload: T) {
  const secret = await getSecretKey();
  const key = CryptoJS.enc.Hex.parse(secret);
  const iv = CryptoJS.enc.Hex.parse(toHex(getRandomBytes(16)));
  const ciphertext = CryptoJS.AES.encrypt(JSON.stringify(payload), key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();

  return `${iv.toString(CryptoJS.enc.Hex)}:${ciphertext}`;
}

async function decryptPayload<T>(payload: string) {
  const secret = await getSecretKey();
  const [ivHex, ciphertext] = payload.split(':');

  if (!ivHex || !ciphertext) {
    throw new Error('Invalid encrypted SQLite payload format.');
  }

  const key = CryptoJS.enc.Hex.parse(secret);
  const iv = CryptoJS.enc.Hex.parse(ivHex);
  const decrypted = CryptoJS.AES.decrypt(ciphertext, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString(CryptoJS.enc.Utf8);

  if (!decrypted) {
    throw new Error('Unable to decrypt SQLite payload.');
  }

  return JSON.parse(decrypted) as T;
}

async function initializeDatabase() {
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const db = await getDatabase();
    await db.runAsync('PRAGMA foreign_keys = ON', []);
    await db.runAsync(HABIT_TABLE_SQL, []);
    await db.runAsync(FALLBACK_TABLE_SQL, []);
    await db.runAsync(FALLBACK_INDEX_SQL, []);
    await db.runAsync(APP_META_TABLE_SQL, []);

    const schemaVersion = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_meta WHERE key = ?',
      [APP_META_SCHEMA_KEY]
    );

    if (schemaVersion?.value !== APP_SCHEMA_VERSION) {
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM habit_fallbacks', []);
        await db.runAsync('DELETE FROM habits', []);
        await db.runAsync('INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)', [
          APP_META_SCHEMA_KEY,
          APP_SCHEMA_VERSION,
        ]);
      });
    }
  })();

  return initPromise;
}

async function insertHabitRow(db: SQLiteDatabase, habit: HabitRecord) {
  const payload = await encryptPayload<HabitInput>({
    title: habit.title,
    subtitle: habit.subtitle,
    deadlineMinutes: habit.deadlineMinutes,
    completedAt: habit.completedAt ?? null,
  });

  await db.runAsync(
    'INSERT INTO habits (id, payload, created_at, updated_at) VALUES (?, ?, ?, ?)',
    [habit.id, payload, habit.createdAt, habit.updatedAt]
  );
}

async function insertFallbackRow(db: SQLiteDatabase, fallback: HabitFallbackRecord) {
  const payload = await encryptPayload<HabitFallbackInput>({
    title: fallback.title,
    subtitle: fallback.subtitle,
  });

  await db.runAsync(
    'INSERT INTO habit_fallbacks (id, habit_id, payload, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
    [fallback.id, fallback.habitId, payload, fallback.createdAt, fallback.updatedAt]
  );
}

function mapHabitRow(row: EncryptedRow): Promise<HabitRecord> {
  return decryptPayload<HabitInput>(row.payload).then((payload) => ({
    id: row.id,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    ...payload,
  }));
}

function mapFallbackRow(row: EncryptedRow & { habitId: string }): Promise<HabitFallbackRecord> {
  return decryptPayload<HabitFallbackInput>(row.payload).then((payload) => ({
    id: row.id,
    habitId: row.habitId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    ...payload,
  }));
}

export async function ensureHabitStoreReady() {
  await initializeDatabase();
}

export async function getHabits() {
  await initializeDatabase();
  const db = await getDatabase();
  const rows = await db.getAllAsync<EncryptedRow>('SELECT id, payload, created_at as createdAt, updated_at as updatedAt FROM habits ORDER BY created_at ASC', []);
  return Promise.all(rows.map(mapHabitRow));
}

export async function getHabitById(id: string) {
  await initializeDatabase();
  const db = await getDatabase();
  const row = await db.getFirstAsync<EncryptedRow>('SELECT id, payload, created_at as createdAt, updated_at as updatedAt FROM habits WHERE id = ?', [id]);
  return row ? mapHabitRow(row) : null;
}

export async function createHabit(input: HabitInput, fallbacks: HabitFallbackInput[] = []) {
  await initializeDatabase();
  const db = await getDatabase();
  const now = Date.now();
  const id = generateId('habit');
  const habit: HabitRecord = { id, createdAt: now, updatedAt: now, ...input };

  await db.withTransactionAsync(async () => {
    await insertHabitRow(db, habit);
    for (const fallback of fallbacks) {
      await insertFallbackRow(db, {
        id: generateId('fallback'),
        habitId: id,
        createdAt: now,
        updatedAt: now,
        ...fallback,
      });
    }
  });

  return habit;
}

export async function updateHabit(id: string, changes: Partial<HabitInput>) {
  await initializeDatabase();
  const db = await getDatabase();
  const current = await getHabitById(id);

  if (!current) {
    return null;
  }

  const next: HabitRecord = {
    ...current,
    ...changes,
    updatedAt: Date.now(),
  };

  const payload = await encryptPayload<HabitInput>({
    title: next.title,
    subtitle: next.subtitle,
    deadlineMinutes: next.deadlineMinutes,
    completedAt: next.completedAt ?? null,
  });

  await db.runAsync('UPDATE habits SET payload = ?, updated_at = ? WHERE id = ?', [payload, next.updatedAt, id]);
  return next;
}

export async function deleteHabit(id: string) {
  await initializeDatabase();
  const db = await getDatabase();
  await db.runAsync('DELETE FROM habits WHERE id = ?', [id]);
}

export async function getFallbacksForHabit(habitId: string) {
  await initializeDatabase();
  const db = await getDatabase();
  const rows = await db.getAllAsync<EncryptedRow & { habitId: string }>('SELECT id, habit_id as habitId, payload, created_at as createdAt, updated_at as updatedAt FROM habit_fallbacks WHERE habit_id = ? ORDER BY created_at ASC', [habitId]);
  return Promise.all(rows.map(mapFallbackRow));
}

export async function getFallbacks() {
  await initializeDatabase();
  const db = await getDatabase();
  const rows = await db.getAllAsync<EncryptedRow & { habitId: string }>('SELECT id, habit_id as habitId, payload, created_at as createdAt, updated_at as updatedAt FROM habit_fallbacks ORDER BY created_at ASC', []);
  return Promise.all(rows.map(mapFallbackRow));
}

export async function createFallback(habitId: string, input: HabitFallbackInput) {
  await initializeDatabase();
  const db = await getDatabase();
  const now = Date.now();
  const fallback: HabitFallbackRecord = {
    id: generateId('fallback'),
    habitId,
    createdAt: now,
    updatedAt: now,
    ...input,
  };

  await insertFallbackRow(db, fallback);
  return fallback;
}

export async function updateFallback(id: string, changes: Partial<HabitFallbackInput>) {
  await initializeDatabase();
  const db = await getDatabase();
  const row = await db.getFirstAsync<EncryptedRow & { habitId: string }>('SELECT id, habit_id as habitId, payload, created_at as createdAt, updated_at as updatedAt FROM habit_fallbacks WHERE id = ?', [id]);

  if (!row) {
    return null;
  }

  const current = await mapFallbackRow(row);
  const next: HabitFallbackRecord = {
    ...current,
    ...changes,
    updatedAt: Date.now(),
  };

  const payload = await encryptPayload<HabitFallbackInput>({
    title: next.title,
    subtitle: next.subtitle,
  });

  await db.runAsync('UPDATE habit_fallbacks SET payload = ?, updated_at = ? WHERE id = ?', [payload, next.updatedAt, id]);
  return next;
}

export async function deleteFallback(id: string) {
  await initializeDatabase();
  const db = await getDatabase();
  await db.runAsync('DELETE FROM habit_fallbacks WHERE id = ?', [id]);
}

export async function getHabitsWithFallbacks() {
  const [habits, fallbacks] = await Promise.all([getHabits(), getFallbacks()]);
  return habits.map((habit) => ({
    ...habit,
    fallbacks: fallbacks.filter((fallback) => fallback.habitId === habit.id),
  }));
}

export function summarizeHabits(habits: HabitRecord[], fallbackCount: number): HabitStats {
  const totalCount = habits.length;
  const completedCount = habits.filter((habit) => Boolean((habit as any).completedAt)).length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;
  const streak = [...habits]
    .sort((left, right) => right.updatedAt - left.updatedAt)
    .reduce((count, habit, index) => {
      const done = Boolean((habit as any).completedAt);
      if (index === 0 && done) {
        return 1;
      }

      if (count === 0) {
        return 0;
      }

      return done ? count + 1 : 0;
    }, 0);

  return {
    totalCount,
    completedCount,
    fallbackCount,
    progress,
    streak,
  };
}