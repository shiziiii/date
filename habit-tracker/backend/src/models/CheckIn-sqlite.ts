import { db } from '../config/database-sqlite';
import { CheckIn, CreateCheckInData } from '../types';
import { format, parseISO, differenceInDays, subDays } from 'date-fns';

export class CheckInModel {
  static async create(checkInData: CreateCheckInData): Promise<number> {
    const database = await db;
    const { habit_id, check_date, notes = '' } = checkInData;
    
    try {
      const result = await database.run(
        'INSERT INTO check_ins (habit_id, check_date, notes) VALUES (?, ?, ?)',
        [habit_id, check_date, notes]
      );
      
      return result.lastID!;
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        throw new Error('该日期已经打过卡了');
      }
      throw error;
    }
  }

  static async findByHabitId(habitId: number, startDate?: string, endDate?: string): Promise<CheckIn[]> {
    const database = await db;
    let query = 'SELECT * FROM check_ins WHERE habit_id = ?';
    const params: any[] = [habitId];
    
    if (startDate && endDate) {
      query += ' AND check_date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }
    
    query += ' ORDER BY check_date DESC';
    
    const checkIns = await database.all(query, params);
    return checkIns;
  }

  static async findByUserIdAndDateRange(userId: number, startDate: string, endDate: string): Promise<CheckIn[]> {
    const database = await db;
    const query = `
      SELECT ci.* FROM check_ins ci
      JOIN habits h ON ci.habit_id = h.id
      WHERE h.user_id = ? AND ci.check_date BETWEEN ? AND ?
      ORDER BY ci.check_date DESC
    `;
    
    const checkIns = await database.all(query, [userId, startDate, endDate]);
    return checkIns;
  }

  static async findByDate(habitId: number, checkDate: string): Promise<CheckIn | null> {
    const database = await db;
    const checkIn = await database.get(
      'SELECT * FROM check_ins WHERE habit_id = ? AND check_date = ?',
      [habitId, checkDate]
    );
    
    return checkIn || null;
  }

  static async delete(habitId: number, checkDate: string): Promise<boolean> {
    const database = await db;
    const result = await database.run(
      'DELETE FROM check_ins WHERE habit_id = ? AND check_date = ?',
      [habitId, checkDate]
    );
    
    return result.changes! > 0;
  }

  static async updateNotes(id: number, notes: string): Promise<boolean> {
    const database = await db;
    const result = await database.run(
      'UPDATE check_ins SET notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [notes, id]
    );
    
    return result.changes! > 0;
  }

  static async getStreakStats(habitId: number): Promise<{ currentStreak: number; longestStreak: number }> {
    const database = await db;
    const checkIns = await database.all(
      'SELECT check_date FROM check_ins WHERE habit_id = ? ORDER BY check_date DESC',
      [habitId]
    );
    
    if (checkIns.length === 0) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    const checkDates = checkIns.map(row => row.check_date);
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

    // 计算当前连续天数
    let currentStreak = 0;
    if (checkDates[0] === today || checkDates[0] === yesterday) {
      currentStreak = 1;
      for (let i = 1; i < checkDates.length; i++) {
        const currentDate = parseISO(checkDates[i]);
        const previousDate = parseISO(checkDates[i - 1]);
        const dayDifference = Math.floor((previousDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (dayDifference === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    // 计算最长连续天数
    let longestStreak = 0;
    let tempStreak = 1;

    for (let i = 1; i < checkDates.length; i++) {
      const currentDate = parseISO(checkDates[i]);
      const previousDate = parseISO(checkDates[i - 1]);
      const dayDifference = Math.floor((previousDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (dayDifference === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return { currentStreak, longestStreak };
  }

  static async getMonthlyStats(habitId: number, year: number, month: number): Promise<{ total: number; rate: number }> {
    const database = await db;
    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
    const endDate = `${year}-${month.toString().padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;
    
    const result = await database.get(
      'SELECT COUNT(*) as total FROM check_ins WHERE habit_id = ? AND check_date BETWEEN ? AND ?',
      [habitId, startDate, endDate]
    );
    
    const total = result.total as number;
    const daysInMonth = new Date(year, month, 0).getDate();
    const rate = Math.round((total / daysInMonth) * 100);
    
    return { total, rate };
  }
}