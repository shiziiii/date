import { db } from '../config/database-sqlite';
import { Habit, CreateHabitData, UpdateHabitData, HabitWithStats } from '../types';

export class HabitModel {
  static async create(userId: number, habitData: CreateHabitData): Promise<number> {
    const database = await db;
    const { name, description = '', color = '#3B82F6' } = habitData;
    
    const result = await database.run(
      'INSERT INTO habits (user_id, name, description, color) VALUES (?, ?, ?, ?)',
      [userId, name, description, color]
    );
    
    return result.lastID!;
  }

  static async findByUserId(userId: number): Promise<Habit[]> {
    const database = await db;
    const habits = await database.all(
      `SELECT * FROM habits 
       WHERE user_id = ? AND is_active = 1 
       ORDER BY created_at DESC`,
      [userId]
    );
    
    return habits;
  }

  static async findById(id: number, userId?: number): Promise<Habit | null> {
    const database = await db;
    let query = 'SELECT * FROM habits WHERE id = ?';
    const params: any[] = [id];
    
    if (userId) {
      query += ' AND user_id = ?';
      params.push(userId);
    }
    
    const habit = await database.get(query, params);
    return habit || null;
  }

  static async update(id: number, userId: number, habitData: UpdateHabitData): Promise<boolean> {
    const database = await db;
    const fields = [];
    const values = [];
    
    if (habitData.name !== undefined) {
      fields.push('name = ?');
      values.push(habitData.name);
    }
    if (habitData.description !== undefined) {
      fields.push('description = ?');
      values.push(habitData.description);
    }
    if (habitData.color !== undefined) {
      fields.push('color = ?');
      values.push(habitData.color);
    }
    if (habitData.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(habitData.is_active ? 1 : 0);
    }
    
    if (fields.length === 0) return false;
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id, userId);
    
    const query = `UPDATE habits SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    const result = await database.run(query, values);
    
    return result.changes! > 0;
  }

  static async delete(id: number, userId: number): Promise<boolean> {
    const database = await db;
    const result = await database.run(
      'UPDATE habits SET is_active = 0 WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    return result.changes! > 0;
  }

  static async getWithStats(userId: number): Promise<HabitWithStats[]> {
    const database = await db;
    const query = `
      SELECT 
        h.*,
        COALESCE(stats.total_check_ins, 0) as total_check_ins,
        0 as current_streak,
        0 as longest_streak
      FROM habits h
      LEFT JOIN (
        SELECT 
          habit_id,
          COUNT(*) as total_check_ins
        FROM check_ins 
        GROUP BY habit_id
      ) stats ON h.id = stats.habit_id
      WHERE h.user_id = ? AND h.is_active = 1
      ORDER BY h.created_at DESC
    `;
    
    const habits = await database.all(query, [userId]);
    return habits;
  }
}