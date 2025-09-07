import { Router } from 'express';
import { CheckInController } from '../controllers/checkInController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 创建打卡记录
router.post('/', CheckInController.createCheckIn);

// 获取今日打卡状态
router.get('/today', CheckInController.getTodayCheckIns);

// 获取用户在指定日期范围的所有打卡记录
router.get('/range', CheckInController.getCheckInsByDateRange);

// 获取习惯的打卡记录
router.get('/habit/:habit_id', CheckInController.getCheckInsByHabit);

// 获取习惯连续打卡统计
router.get('/habit/:habit_id/stats', CheckInController.getHabitStreakStats);

// 更新打卡记录备注
router.patch('/:id/notes', CheckInController.updateCheckInNotes);

// 删除打卡记录
router.delete('/habit/:habit_id/date/:check_date', CheckInController.deleteCheckIn);

export default router;