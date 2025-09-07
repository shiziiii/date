import { Response } from 'express';
import { HabitModel } from '../models/Habit-sqlite';
import { ResponseUtils } from '../utils/response';
import { AuthRequest, CreateHabitData, UpdateHabitData } from '../types';

export class HabitController {
  // 获取用户所有习惯
  static async getHabits(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const habits = await HabitModel.findByUserId(userId);
      
      ResponseUtils.success(res, habits, '获取习惯列表成功');
    } catch (error) {
      console.error('获取习惯列表错误:', error);
      ResponseUtils.serverError(res, '获取习惯列表失败');
    }
  }

  // 获取用户习惯及统计信息
  static async getHabitsWithStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const habits = await HabitModel.getWithStats(userId);
      
      ResponseUtils.success(res, habits, '获取习惯统计成功');
    } catch (error) {
      console.error('获取习惯统计错误:', error);
      ResponseUtils.serverError(res, '获取习惯统计失败');
    }
  }

  // 获取单个习惯
  static async getHabit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const habitId = parseInt(req.params.id);
      const userId = req.user!.id;

      if (isNaN(habitId)) {
        ResponseUtils.validationError(res, '无效的习惯ID');
        return;
      }

      const habit = await HabitModel.findById(habitId, userId);
      if (!habit) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      ResponseUtils.success(res, habit, '获取习惯详情成功');
    } catch (error) {
      console.error('获取习惯详情错误:', error);
      ResponseUtils.serverError(res, '获取习惯详情失败');
    }
  }

  // 创建习惯
  static async createHabit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { name, description, color }: CreateHabitData = req.body;

      // 参数验证
      if (!name || name.trim().length === 0) {
        ResponseUtils.validationError(res, '习惯名称不能为空');
        return;
      }

      if (name.length > 100) {
        ResponseUtils.validationError(res, '习惯名称不能超过100个字符');
        return;
      }

      if (description && description.length > 500) {
        ResponseUtils.validationError(res, '习惯描述不能超过500个字符');
        return;
      }

      // 验证颜色格式
      if (color && !/^#[0-9A-F]{6}$/i.test(color)) {
        ResponseUtils.validationError(res, '颜色格式不正确，请使用十六进制格式（如：#3B82F6）');
        return;
      }

      const habitId = await HabitModel.create(userId, {
        name: name.trim(),
        description: description?.trim(),
        color
      });

      const habit = await HabitModel.findById(habitId);
      ResponseUtils.created(res, habit, '创建习惯成功');

    } catch (error) {
      console.error('创建习惯错误:', error);
      ResponseUtils.serverError(res, '创建习惯失败');
    }
  }

  // 更新习惯
  static async updateHabit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const habitId = parseInt(req.params.id);
      const userId = req.user!.id;
      const updateData: UpdateHabitData = req.body;

      if (isNaN(habitId)) {
        ResponseUtils.validationError(res, '无效的习惯ID');
        return;
      }

      // 检查习惯是否存在
      const existingHabit = await HabitModel.findById(habitId, userId);
      if (!existingHabit) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      // 参数验证
      if (updateData.name !== undefined) {
        if (!updateData.name || updateData.name.trim().length === 0) {
          ResponseUtils.validationError(res, '习惯名称不能为空');
          return;
        }
        if (updateData.name.length > 100) {
          ResponseUtils.validationError(res, '习惯名称不能超过100个字符');
          return;
        }
        updateData.name = updateData.name.trim();
      }

      if (updateData.description !== undefined && updateData.description.length > 500) {
        ResponseUtils.validationError(res, '习惯描述不能超过500个字符');
        return;
      }

      if (updateData.color && !/^#[0-9A-F]{6}$/i.test(updateData.color)) {
        ResponseUtils.validationError(res, '颜色格式不正确，请使用十六进制格式（如：#3B82F6）');
        return;
      }

      const updated = await HabitModel.update(habitId, userId, updateData);
      if (!updated) {
        ResponseUtils.serverError(res, '更新习惯失败');
        return;
      }

      const habit = await HabitModel.findById(habitId, userId);
      ResponseUtils.success(res, habit, '更新习惯成功');

    } catch (error) {
      console.error('更新习惯错误:', error);
      ResponseUtils.serverError(res, '更新习惯失败');
    }
  }

  // 删除习惯（软删除）
  static async deleteHabit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const habitId = parseInt(req.params.id);
      const userId = req.user!.id;

      if (isNaN(habitId)) {
        ResponseUtils.validationError(res, '无效的习惯ID');
        return;
      }

      // 检查习惯是否存在
      const existingHabit = await HabitModel.findById(habitId, userId);
      if (!existingHabit) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      const deleted = await HabitModel.delete(habitId, userId);
      if (!deleted) {
        ResponseUtils.serverError(res, '删除习惯失败');
        return;
      }

      ResponseUtils.success(res, null, '删除习惯成功');

    } catch (error) {
      console.error('删除习惯错误:', error);
      ResponseUtils.serverError(res, '删除习惯失败');
    }
  }

  // 恢复习惯
  static async restoreHabit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const habitId = parseInt(req.params.id);
      const userId = req.user!.id;

      if (isNaN(habitId)) {
        ResponseUtils.validationError(res, '无效的习惯ID');
        return;
      }

      const updated = await HabitModel.update(habitId, userId, { is_active: true });
      if (!updated) {
        ResponseUtils.notFound(res, '习惯不存在');
        return;
      }

      const habit = await HabitModel.findById(habitId, userId);
      ResponseUtils.success(res, habit, '恢复习惯成功');

    } catch (error) {
      console.error('恢复习惯错误:', error);
      ResponseUtils.serverError(res, '恢复习惯失败');
    }
  }
}