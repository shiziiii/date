import { Request, Response, NextFunction } from 'express';
import { AuthUtils } from '../utils/auth';
import { UserModel } from '../models/User-sqlite';
import { ResponseUtils } from '../utils/response';
import { AuthRequest } from '../types';

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    ResponseUtils.unauthorized(res, '需要提供访问令牌');
    return;
  }

  const payload = AuthUtils.verifyToken(token);
  if (!payload) {
    ResponseUtils.unauthorized(res, '无效的访问令牌');
    return;
  }

  try {
    const user = await UserModel.findById(payload.userId);
    if (!user) {
      ResponseUtils.unauthorized(res, '用户不存在');
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('认证中间件错误:', error);
    ResponseUtils.serverError(res, '认证失败');
  }
};