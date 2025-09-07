import { Router } from 'express';
import { StatsController } from '../controllers/statsController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// 所有路由都需要认证
router.use(authenticateToken);

// 获取用户总体统计
router.get('/overview', StatsController.getOverallStats);

// 获取月度统计
router.get('/monthly', StatsController.getMonthlyStats);

// 获取习惯趋势统计
router.get('/trends', StatsController.getHabitTrends);

// 获取周完成率统计
router.get('/weekly', StatsController.getWeeklyCompletionStats);

// 获取习惯排行榜
router.get('/leaderboard', StatsController.getHabitLeaderboard);

export default router;