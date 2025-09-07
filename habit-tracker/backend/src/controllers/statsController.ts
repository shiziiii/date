import { Response } from 'express';
import { CheckInModel } from '../models/CheckIn-sqlite';
import { HabitModel } from '../models/Habit-sqlite';
import { ResponseUtils } from '../utils/response';
import { AuthRequest } from '../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getYear, getMonth, isValid, parseISO } from 'date-fns';

export class StatsController {
  // 获取用户总体统计
  static async getOverallStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      
      // 获取所有活跃习惯
      const habits = await HabitModel.findByUserId(userId);
      const totalHabits = habits.length;
      
      if (totalHabits === 0) {
        ResponseUtils.success(res, {
          totalHabits: 0,
          totalCheckIns: 0,
          averageStreaks: 0,
          todayCheckIns: 0,
          checkInRate: 0
        }, '获取统计数据成功');
        return;
      }

      // 获取今日打卡数量
      const today = format(new Date(), 'yyyy-MM-dd');
      const todayCheckIns = await CheckInModel.findByUserIdAndDateRange(userId, today, today);
      
      // 计算总打卡次数和平均连续天数
      let totalCheckIns = 0;
      let totalCurrentStreaks = 0;
      
      for (const habit of habits) {
        const checkIns = await CheckInModel.findByHabitId(habit.id);
        totalCheckIns += checkIns.length;
        
        const streakStats = await CheckInModel.getStreakStats(habit.id);
        totalCurrentStreaks += streakStats.currentStreak;
      }
      
      const averageStreaks = totalHabits > 0 ? Math.round(totalCurrentStreaks / totalHabits) : 0;
      const checkInRate = totalHabits > 0 ? Math.round((todayCheckIns.length / totalHabits) * 100) : 0;

      ResponseUtils.success(res, {
        totalHabits,
        totalCheckIns,
        averageStreaks,
        todayCheckIns: todayCheckIns.length,
        checkInRate
      }, '获取统计数据成功');

    } catch (error) {
      console.error('获取总体统计错误:', error);
      ResponseUtils.serverError(res, '获取统计数据失败');
    }
  }

  // 获取月度统计
  static async getMonthlyStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { year, month } = req.query as { year?: string; month?: string };
      
      const currentYear = year ? parseInt(year) : new Date().getFullYear();
      const currentMonth = month ? parseInt(month) : new Date().getMonth() + 1;
      
      if (isNaN(currentYear) || isNaN(currentMonth) || currentMonth < 1 || currentMonth > 12) {
        ResponseUtils.validationError(res, '年份或月份参数无效');
        return;
      }

      const startDate = format(startOfMonth(new Date(currentYear, currentMonth - 1)), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(new Date(currentYear, currentMonth - 1)), 'yyyy-MM-dd');
      
      // 获取该月所有打卡记录
      const checkIns = await CheckInModel.findByUserIdAndDateRange(userId, startDate, endDate);
      
      // 按日期分组统计
      const dailyStats: Record<string, number> = {};
      checkIns.forEach(checkIn => {
        const date = checkIn.check_date;
        dailyStats[date] = (dailyStats[date] || 0) + 1;
      });
      
      // 获取所有活跃习惯数量
      const habits = await HabitModel.findByUserId(userId);
      const totalHabits = habits.length;
      
      // 生成完整月份数据
      const monthStart = startOfMonth(new Date(currentYear, currentMonth - 1));
      const monthEnd = endOfMonth(new Date(currentYear, currentMonth - 1));
      const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
      
      const dailyData = daysInMonth.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const checkInCount = dailyStats[dateStr] || 0;
        const completionRate = totalHabits > 0 ? Math.round((checkInCount / totalHabits) * 100) : 0;
        
        return {
          date: dateStr,
          checkIns: checkInCount,
          totalHabits,
          completionRate
        };
      });
      
      // 计算月度总计
      const totalCheckIns = Object.values(dailyStats).reduce((sum, count) => sum + count, 0);
      const totalPossibleCheckIns = totalHabits * daysInMonth.length;
      const overallCompletionRate = totalPossibleCheckIns > 0 ? Math.round((totalCheckIns / totalPossibleCheckIns) * 100) : 0;

      ResponseUtils.success(res, {
        year: currentYear,
        month: currentMonth,
        dailyData,
        summary: {
          totalCheckIns,
          totalPossibleCheckIns,
          completionRate: overallCompletionRate,
          totalHabits
        }
      }, '获取月度统计成功');

    } catch (error) {
      console.error('获取月度统计错误:', error);
      ResponseUtils.serverError(res, '获取月度统计失败');
    }
  }

  // 获取习惯趋势统计
  static async getHabitTrends(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { days = '30' } = req.query as { days?: string };
      
      const daysCount = parseInt(days);
      if (isNaN(daysCount) || daysCount < 1 || daysCount > 365) {
        ResponseUtils.validationError(res, '天数参数无效，必须在1-365之间');
        return;
      }
      
      // 计算日期范围
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - daysCount + 1);
      
      const startDateStr = format(startDate, 'yyyy-MM-dd');
      const endDateStr = format(endDate, 'yyyy-MM-dd');
      
      // 获取所有习惯
      const habits = await HabitModel.findByUserId(userId);
      
      // 为每个习惯计算趋势数据
      const habitTrends = await Promise.all(
        habits.map(async (habit) => {
          const checkIns = await CheckInModel.findByHabitId(habit.id, startDateStr, endDateStr);
          const streakStats = await CheckInModel.getStreakStats(habit.id);
          
          // 按日期分组
          const checkInsByDate: Record<string, boolean> = {};
          checkIns.forEach(checkIn => {
            checkInsByDate[checkIn.check_date] = true;
          });
          
          // 生成每日数据
          const dailyData = [];
          for (let i = 0; i < daysCount; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            const dateStr = format(currentDate, 'yyyy-MM-dd');
            
            dailyData.push({
              date: dateStr,
              checked: checkInsByDate[dateStr] || false
            });
          }
          
          const totalCheckIns = checkIns.length;
          const completionRate = Math.round((totalCheckIns / daysCount) * 100);
          
          return {
            habit: {
              id: habit.id,
              name: habit.name,
              color: habit.color
            },
            stats: {
              totalCheckIns,
              completionRate,
              currentStreak: streakStats.currentStreak,
              longestStreak: streakStats.longestStreak
            },
            dailyData
          };
        })
      );

      ResponseUtils.success(res, {
        dateRange: {
          startDate: startDateStr,
          endDate: endDateStr,
          days: daysCount
        },
        habits: habitTrends
      }, '获取习惯趋势统计成功');

    } catch (error) {
      console.error('获取习惯趋势统计错误:', error);
      ResponseUtils.serverError(res, '获取习惯趋势统计失败');
    }
  }

  // 获取周完成率统计
  static async getWeeklyCompletionStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { weeks = '12' } = req.query as { weeks?: string };
      
      const weeksCount = parseInt(weeks);
      if (isNaN(weeksCount) || weeksCount < 1 || weeksCount > 52) {
        ResponseUtils.validationError(res, '周数参数无效，必须在1-52之间');
        return;
      }
      
      const habits = await HabitModel.findByUserId(userId);
      const totalHabits = habits.length;
      
      const weeklyData = [];
      
      for (let i = weeksCount - 1; i >= 0; i--) {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() - i * 7);
        const startDate = new Date(endDate);
        startDate.setDate(endDate.getDate() - 6);
        
        const startDateStr = format(startDate, 'yyyy-MM-dd');
        const endDateStr = format(endDate, 'yyyy-MM-dd');
        
        const checkIns = await CheckInModel.findByUserIdAndDateRange(userId, startDateStr, endDateStr);
        const totalCheckIns = checkIns.length;
        const possibleCheckIns = totalHabits * 7;
        const completionRate = possibleCheckIns > 0 ? Math.round((totalCheckIns / possibleCheckIns) * 100) : 0;
        
        weeklyData.push({
          weekStart: startDateStr,
          weekEnd: endDateStr,
          totalCheckIns,
          possibleCheckIns,
          completionRate
        });
      }

      ResponseUtils.success(res, {
        weeks: weeksCount,
        totalHabits,
        weeklyData
      }, '获取周完成率统计成功');

    } catch (error) {
      console.error('获取周完成率统计错误:', error);
      ResponseUtils.serverError(res, '获取周完成率统计失败');
    }
  }

  // 获取习惯排行榜
  static async getHabitLeaderboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      
      const habits = await HabitModel.findByUserId(userId);
      
      const leaderboard = await Promise.all(
        habits.map(async (habit) => {
          const streakStats = await CheckInModel.getStreakStats(habit.id);
          const allCheckIns = await CheckInModel.findByHabitId(habit.id);
          const monthlyStats = await CheckInModel.getMonthlyStats(habit.id, new Date().getFullYear(), new Date().getMonth() + 1);
          
          return {
            habit: {
              id: habit.id,
              name: habit.name,
              color: habit.color,
              created_at: habit.created_at
            },
            stats: {
              currentStreak: streakStats.currentStreak,
              longestStreak: streakStats.longestStreak,
              totalCheckIns: allCheckIns.length,
              thisMonthCheckIns: monthlyStats.total,
              thisMonthRate: monthlyStats.rate
            }
          };
        })
      );
      
      // 按当前连续天数排序
      leaderboard.sort((a, b) => b.stats.currentStreak - a.stats.currentStreak);

      ResponseUtils.success(res, leaderboard, '获取习惯排行榜成功');

    } catch (error) {
      console.error('获取习惯排行榜错误:', error);
      ResponseUtils.serverError(res, '获取习惯排行榜失败');
    }
  }
}