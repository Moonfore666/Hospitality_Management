import Database from 'better-sqlite3';

export const db = new Database('hotel_data.db');

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      rooms_available INTEGER NOT NULL,
      rooms_sold INTEGER NOT NULL,
      occupancy_rate REAL NOT NULL,
      current_price REAL NOT NULL,
      suggested_price REAL,
      revenue REAL NOT NULL,
      price_reasoning TEXT
    )
  `);
}
