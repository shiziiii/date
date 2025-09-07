import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

// SQLite数据库文件路径
const dbPath = path.join(process.cwd(), 'habit_tracker.db');

export const db = open({
  filename: dbPath,
  driver: sqlite3.Database,
});

export const initDatabase = async () => {
  const database = await db;
  
  // 创建用户表
  await database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建习惯表
  await database.exec(`
    CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      color TEXT DEFAULT '#3B82F6',
      is_active BOOLEAN DEFAULT TRUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // 创建打卡记录表
  await database.exec(`
    CREATE TABLE IF NOT EXISTS check_ins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id INTEGER NOT NULL,
      check_date DATE NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(habit_id, check_date),
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
    )
  `);

  // 创建索引
  await database.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_habits_user_id ON habits(user_id);
    CREATE INDEX IF NOT EXISTS idx_habits_active ON habits(is_active);
    CREATE INDEX IF NOT EXISTS idx_check_ins_habit_id ON check_ins(habit_id);
    CREATE INDEX IF NOT EXISTS idx_check_ins_date ON check_ins(check_date);
    CREATE INDEX IF NOT EXISTS idx_check_ins_habit_date ON check_ins(habit_id, check_date);
  `);

  console.log('✅ SQLite数据库初始化完成');
};