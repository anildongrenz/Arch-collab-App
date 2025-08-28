const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'collab.db');
const db = new sqlite3.Database(dbPath);

function initDB() {
  db.serialize(() => {
    // Teams table
    db.run(`CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      team_id INTEGER,
      session_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (team_id) REFERENCES teams (id)
    )`);

    // Chat messages table
    db.run(`CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id INTEGER,
      user_name TEXT,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'user',
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (team_id) REFERENCES teams (id)
    )`);

    // Whiteboard objects table (sticky notes, uploads, etc.)
    db.run(`CREATE TABLE IF NOT EXISTS whiteboard_objects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id INTEGER,
      type TEXT NOT NULL,
      content TEXT,
      position_x REAL,
      position_y REAL,
      width REAL,
      height REAL,
      color TEXT,
      file_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (team_id) REFERENCES teams (id)
    )`);

    console.log('Database initialized successfully');
  });
}

module.exports = { db, initDB };