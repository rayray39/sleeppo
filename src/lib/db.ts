import "server-only";

import path from "node:path";
import Database from "better-sqlite3";

import { addDays, getWindow, toISODate } from "@/lib/dates";

export type SleepRecord = {
  id: string;
  sleepDate: string; // 'YYYY-MM-DD', the night the sleep happened
  createdAt: string; // ISO timestamp of insert
  editedAt: string; // ISO timestamp of last edit, equals createdAt on insert
  sleepLog: string;
  sleepQuality: number; // 1-5
};

const DB_PATH = path.join(process.cwd(), "sleeppo.db");

let db: Database.Database | undefined;  // define db and type

/** Open the database once per process, creating and seeding it if needed. */
function getDb(): Database.Database {
  if (db) return db;    // if db already created, return db

  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS sleep_records (
      id           TEXT PRIMARY KEY,
      sleepDate    TEXT NOT NULL UNIQUE,
      createdAt    TEXT NOT NULL,
      editedAt     TEXT NOT NULL,
      sleepLog     TEXT NOT NULL,
      sleepQuality INTEGER NOT NULL CHECK (sleepQuality BETWEEN 1 AND 5)
    );
  `);

  seedIfEmpty(db);
  return db;
}

/** Fake dataset to populate the table.
*/
const SEED_LOGS: Array<{ sleepLog: string; sleepQuality: number }> = [
  { sleepLog: "Slept through the night, woke up before the alarm.", sleepQuality: 5 },
  { sleepLog: "Took a while to drop off but stayed asleep after that.", sleepQuality: 4 },
  { sleepLog: "Woke up twice, couldn't get comfortable.", sleepQuality: 2 },
  { sleepLog: "Late dinner, restless for most of the night.", sleepQuality: 2 },
  { sleepLog: "Solid eight hours, no interruptions at all.", sleepQuality: 5 },
  { sleepLog: "Went to bed too late, groggy in the morning.", sleepQuality: 3 },
  { sleepLog: "Noisy outside, light sleep the whole way through.", sleepQuality: 1 },
];

/** Seed the 7-day window with one fake record per night, first run only. */
function seedIfEmpty(database: Database.Database): void {
  const { count } = database
    .prepare("SELECT COUNT(*) AS count FROM sleep_records")
    .get() as { count: number };
  if (count > 0) return;    // if the total num of rows > 0 (already seeded with data), return

  const now = new Date();
  const insert = database.prepare(`
    INSERT INTO sleep_records (id, sleepDate, createdAt, editedAt, sleepLog, sleepQuality)
    VALUES (@id, @sleepDate, @createdAt, @editedAt, @sleepLog, @sleepQuality)
  `);

  const seedAll = database.transaction(() => {
    SEED_LOGS.forEach((entry, index) => {
      // index 0 is yesterday, index 6 is seven days ago.
      const sleepDate = toISODate(addDays(now, -(index + 1)));
      const createdAt = addDays(now, -index).toISOString();
      insert.run({
        id: crypto.randomUUID(),
        sleepDate,
        createdAt,
        editedAt: createdAt,
        ...entry,
      });
    });
  });

  seedAll();
}

/** Records whose sleepDate falls in the 7-day window, newest night first. */
export function getRecordsInWindow(today: Date = new Date()): SleepRecord[] {
  const { from, to } = getWindow(today);
  return getDb()
    .prepare(
      `SELECT * FROM sleep_records
       WHERE sleepDate BETWEEN ? AND ?
       ORDER BY sleepDate DESC`
    )
    .all(from, to) as SleepRecord[];    // return as a list of SleepRecord
}

/** The record for a given night, if one exists. */
export function getRecordByDate(sleepDate: string): SleepRecord | undefined {
  return getDb()
    .prepare("SELECT * FROM sleep_records WHERE sleepDate = ?")
    .get(sleepDate) as SleepRecord | undefined;
}

export function getRecordById(id: string): SleepRecord | undefined {
  return getDb()
    .prepare("SELECT * FROM sleep_records WHERE id = ?")
    .get(id) as SleepRecord | undefined;
}

/** Insert a new record. Caller must have validated the input. */
export function insertRecord(input: {
  sleepDate: string;
  sleepLog: string;
  sleepQuality: number;
}): SleepRecord {
  const now = new Date().toISOString();
  const record: SleepRecord = {
    id: crypto.randomUUID(),
    sleepDate: input.sleepDate,
    createdAt: now,
    editedAt: now,
    sleepLog: input.sleepLog,
    sleepQuality: input.sleepQuality,
  };

  getDb()
    .prepare(
      `INSERT INTO sleep_records (id, sleepDate, createdAt, editedAt, sleepLog, sleepQuality)
       VALUES (@id, @sleepDate, @createdAt, @editedAt, @sleepLog, @sleepQuality)`
    )
    .run(record);

  return record;    // return the row on successful insertion
}

/** Update a record's log and quality, stamping editedAt. sleepDate never moves. */
export function updateRecord(input: {
  id: string;
  sleepLog: string;
  sleepQuality: number;
}): SleepRecord | undefined {
  const editedAt = new Date().toISOString();
  const result = getDb()
    .prepare(
      `UPDATE sleep_records
       SET sleepLog = @sleepLog, sleepQuality = @sleepQuality, editedAt = @editedAt
       WHERE id = @id`
    )
    .run({ ...input, editedAt });   // looks for row with 'id'

  if (result.changes === 0) return undefined;
  return getRecordById(input.id);   // return row on successful insertion
}

/**
 * Records from `from` (inclusive) onward, newest night first.
 *
 * The Logs page renders on the server but the 7-day window is anchored to the
 * browser's date, which can sit a day either side of the server's. The page
 * therefore reads a buffered range and the client narrows it to its own window.
 */
export function getRecordsFrom(from: string): SleepRecord[] {
  return getDb()
    .prepare(
      `SELECT * FROM sleep_records
       WHERE sleepDate >= ?
       ORDER BY sleepDate DESC`
    )
    .all(from) as SleepRecord[];    // returns records with sleepDate later than 'from'
}
