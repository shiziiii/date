import { Router } from 'express';
import { HabitController } from '../controllers/habitController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取用户所有习惯
router.get('/', HabitController.getHabits);

// 获取用户习惯及统计信息
router.get('/stats', HabitController.getHabitsWithStats);

// 获取单个习惯
router.get('/:id', HabitController.getHabit);

// 创建习惯
router.post('/', HabitController.createHabit);

// 更新习惯
router.put('/:id', HabitController.updateHabit);

// 删除习惯（软删除）
router.delete('/:id', HabitController.deleteHabit);

// 恢复习惯
router.patch('/:id/restore', HabitController.restoreHabit);

export default router;