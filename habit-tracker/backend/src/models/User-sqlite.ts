import { db } from '../config/database-sqlite';
import { User, CreateUserData } from '../types';

export class UserModel {
  static async create(userData: CreateUserData): Promise<number> {
    const database = await db;
    const { username, email, password } = userData;
    
    const result = await database.run(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, password]
    );
    
    return result.lastID!;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const database = await db;
    const user = await database.get(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    return user || null;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const database = await db;
    const user = await database.get(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    
    return user || null;
  }

  static async findById(id: number): Promise<User | null> {
    const database = await db;
    const user = await database.get(
      'SELECT id, username, email, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    
    return user || null;
  }

  static async updateLastLogin(id: number): Promise<void> {
    const database = await db;
    await database.run(
      'UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );
  }

  static async deleteById(id: number): Promise<boolean> {
    const database = await db;
    const result = await database.run(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    
    return result.changes! > 0;
  }
}