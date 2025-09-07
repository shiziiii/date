import { Response } from 'express';
import { CheckInModel } from '../models/CheckIn-sqlite';
import { HabitModel } from '../models/Habit-sqlite';
import { ResponseUtils } from '../utils/response';
import { AuthRequest, CreateCheckInData } from '../types';
import { format, isValid, parseISO } from 'date-fns';

export class CheckInController {
  // 创建打卡记录
  static async createCheckIn(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { habit_id, check_date, notes }: CreateCheckInData = req.body;

      // 参数验证
      if (!habit_id || !check_date) {
        ResponseUtils.validationError(res, '习惯ID和打卡日期不能为空');
        return;
      }

      // 验证日期格式
      if (!isValid(parseISO(check_date))) {
        ResponseUtils.validationError(res, '日期格式不正确，请使用 YYYY-MM-DD 格式');
        return;
      }

      // 验证习惯是否存在且属于当前用户
      const habit = await HabitModel.findById(habit_id, userId);
      if (!habit) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      if (!habit.is_active) {
        ResponseUtils.validationError(res, '不能为已删除的习惯打卡');
        return;
      }

      // 验证备注长度
      if (notes && notes.length > 500) {
        ResponseUtils.validationError(res, '备注不能超过500个字符');
        return;
      }

      const checkInId = await CheckInModel.create({
        habit_id,
        check_date,
        notes: notes?.trim()
      });

      const checkIn = {
        id: checkInId,
        habit_id,
        check_date,
        notes: notes?.trim() || '',
        created_at: new Date(),
        updated_at: new Date()
      };

      ResponseUtils.created(res, checkIn, '打卡成功');

    } catch (error: any) {
      if (error.message === '该日期已经打过卡了') {
        ResponseUtils.validationError(res, error.message);
        return;
      }
      console.error('创建打卡记录错误:', error);
      ResponseUtils.serverError(res, '打卡失败');
    }
  }

  // 删除打卡记录
  static async deleteCheckIn(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { habit_id, check_date } = req.params;

      if (!habit_id || !check_date) {
        ResponseUtils.validationError(res, '习惯ID和日期不能为空');
        return;
      }

      // 验证日期格式
      if (!isValid(parseISO(check_date))) {
        ResponseUtils.validationError(res, '日期格式不正确');
        return;
      }

      // 验证习惯是否存在且属于当前用户
      const habit = await HabitModel.findById(parseInt(habit_id), userId);
      if (!habit) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      // 检查打卡记录是否存在
      const existingCheckIn = await CheckInModel.findByDate(parseInt(habit_id), check_date);
      if (!existingCheckIn) {
        ResponseUtils.notFound(res, '打卡记录不存在');
        return;
      }

      const deleted = await CheckInModel.delete(parseInt(habit_id), check_date);
      if (!deleted) {
        ResponseUtils.serverError(res, '取消打卡失败');
        return;
      }

      ResponseUtils.success(res, null, '取消打卡成功');

    } catch (error) {
      console.error('删除打卡记录错误:', error);
      ResponseUtils.serverError(res, '取消打卡失败');
    }
  }

  // 获取习惯的打卡记录
  static async getCheckInsByHabit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const habitId = parseInt(req.params.habit_id);
      const { start_date, end_date } = req.query as { start_date?: string; end_date?: string };

      if (isNaN(habitId)) {
        ResponseUtils.validationError(res, '无效的习惯ID');
        return;
      }

      // 验证习惯是否存在且属于当前用户
      const habit = await HabitModel.findById(habitId, userId);
      if (!habit) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      // 验证日期格式
      if (start_date && !isValid(parseISO(start_date))) {
        ResponseUtils.validationError(res, '开始日期格式不正确');
        return;
      }

      if (end_date && !isValid(parseISO(end_date))) {
        ResponseUtils.validationError(res, '结束日期格式不正确');
        return;
      }

      const checkIns = await CheckInModel.findByHabitId(habitId, start_date, end_date);
      ResponseUtils.success(res, checkIns, '获取打卡记录成功');

    } catch (error) {
      console.error('获取打卡记录错误:', error);
      ResponseUtils.serverError(res, '获取打卡记录失败');
    }
  }

  // 获取用户在指定日期范围的所有打卡记录
  static async getCheckInsByDateRange(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { start_date, end_date } = req.query as { start_date: string; end_date: string };

      if (!start_date || !end_date) {
        ResponseUtils.validationError(res, '开始日期和结束日期不能为空');
        return;
      }

      // 验证日期格式
      if (!isValid(parseISO(start_date)) || !isValid(parseISO(end_date))) {
        ResponseUtils.validationError(res, '日期格式不正确，请使用 YYYY-MM-DD 格式');
        return;
      }

      const checkIns = await CheckInModel.findByUserIdAndDateRange(userId, start_date, end_date);
      ResponseUtils.success(res, checkIns, '获取打卡记录成功');

    } catch (error) {
      console.error('获取打卡记录错误:', error);
      ResponseUtils.serverError(res, '获取打卡记录失败');
    }
  }

  // 更新打卡记录备注
  static async updateCheckInNotes(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const checkInId = parseInt(req.params.id);
      const { notes } = req.body;

      if (isNaN(checkInId)) {
        ResponseUtils.validationError(res, '无效的打卡记录ID');
        return;
      }

      // 验证备注长度
      if (notes && notes.length > 500) {
        ResponseUtils.validationError(res, '备注不能超过500个字符');
        return;
      }

      // TODO: 需要验证打卡记录是否属于当前用户
      // 这里需要先查询打卡记录，然后验证对应的习惯是否属于当前用户

      const updated = await CheckInModel.updateNotes(checkInId, notes?.trim() || '');
      if (!updated) {
        ResponseUtils.notFound(res, '打卡记录不存在');
        return;
      }

      ResponseUtils.success(res, null, '更新备注成功');

    } catch (error) {
      console.error('更新打卡记录备注错误:', error);
      ResponseUtils.serverError(res, '更新备注失败');
    }
  }

  // 获取今日打卡状态
  static async getTodayCheckIns(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const today = format(new Date(), 'yyyy-MM-dd');

      const checkIns = await CheckInModel.findByUserIdAndDateRange(userId, today, today);
      ResponseUtils.success(res, checkIns, '获取今日打卡状态成功');

    } catch (error) {
      console.error('获取今日打卡状态错误:', error);
      ResponseUtils.serverError(res, '获取今日打卡状态失败');
    }
  }

  // 获取习惯连续打卡统计
  static async getHabitStreakStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const habitId = parseInt(req.params.habit_id);

      if (isNaN(habitId)) {
        ResponseUtils.validationError(res, '无效的习惯ID');
        return;
      }

      // 验证习惯是否存在且属于当前用户
      const habit = await HabitModel.findById(habitId, userId);
      if (!habit) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      const stats = await CheckInModel.getStreakStats(habitId);
      ResponseUtils.success(res, stats, '获取连续打卡统计成功');

    } catch (error) {
      console.error('获取连续打卡统计错误:', error);
      ResponseUtils.serverError(res, '获取连续打卡统计失败');
    }
  }
}