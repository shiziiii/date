import { Request, Response } from 'express';
import { UserModel } from '../models/User-sqlite';
import { AuthUtils, validateEmail, validatePassword, validateUsername } from '../utils/auth';
import { ResponseUtils } from '../utils/response';
import { CreateUserData, LoginData, AuthRequest } from '../types';

export class AuthController {
  // 用户注册
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password }: CreateUserData = req.body;

      // 参数验证
      if (!username || !email || !password) {
        ResponseUtils.validationError(res, '用户名、邮箱和密码都不能为空');
        return;
      }

      // 用户名验证
      const usernameValidation = validateUsername(username);
      if (!usernameValidation.isValid) {
        ResponseUtils.validationError(res, usernameValidation.message!);
        return;
      }

      // 邮箱验证
      if (!validateEmail(email)) {
        ResponseUtils.validationError(res, '邮箱格式不正确');
        return;
      }

      // 密码验证
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        ResponseUtils.validationError(res, passwordValidation.message!);
        return;
      }

      // 检查用户名是否已存在
      const existingUsername = await UserModel.findByUsername(username);
      if (existingUsername) {
        ResponseUtils.validationError(res, '用户名已存在');
        return;
      }

      // 检查邮箱是否已存在
      const existingEmail = await UserModel.findByEmail(email);
      if (existingEmail) {
        ResponseUtils.validationError(res, '邮箱已被注册');
        return;
      }

      // 加密密码
      const hashedPassword = await AuthUtils.hashPassword(password);

      // 创建用户
      const userId = await UserModel.create({
        username,
        email,
        password: hashedPassword
      });

      // 生成令牌
      const token = AuthUtils.generateToken({
        userId,
        email
      });

      // 获取用户信息
      const user = await UserModel.findById(userId);

      ResponseUtils.created(res, {
        token,
        user: {
          id: user!.id,
          username: user!.username,
          email: user!.email,
          created_at: user!.created_at
        }
      }, '注册成功');

    } catch (error) {
      console.error('注册错误:', error);
      ResponseUtils.serverError(res, '注册失败');
    }
  }

  // 用户登录
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password }: LoginData = req.body;

      // 参数验证
      if (!email || !password) {
        ResponseUtils.validationError(res, '邮箱和密码不能为空');
        return;
      }

      if (!validateEmail(email)) {
        ResponseUtils.validationError(res, '邮箱格式不正确');
        return;
      }

      // 查找用户
      const user = await UserModel.findByEmail(email);
      if (!user) {
        ResponseUtils.validationError(res, '邮箱或密码错误');
        return;
      }

      // 验证密码
      const isValidPassword = await AuthUtils.comparePassword(password, user.password_hash!);
      if (!isValidPassword) {
        ResponseUtils.validationError(res, '邮箱或密码错误');
        return;
      }

      // 更新最后登录时间
      await UserModel.updateLastLogin(user.id);

      // 生成令牌
      const token = AuthUtils.generateToken({
        userId: user.id,
        email: user.email
      });

      ResponseUtils.success(res, {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          created_at: user.created_at
        }
      }, '登录成功');

    } catch (error) {
      console.error('登录错误:', error);
      ResponseUtils.serverError(res, '登录失败');
    }
  }

  // 获取当前用户信息
  static async getCurrentUser(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = req.user!;
      
      ResponseUtils.success(res, {
        id: user.id,
        username: user.username,
        email: user.email,
        created_at: user.created_at
      }, '获取用户信息成功');

    } catch (error) {
      console.error('获取用户信息错误:', error);
      ResponseUtils.serverError(res, '获取用户信息失败');
    }
  }

  // 验证令牌
  static async verifyToken(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.body;

      if (!token) {
        ResponseUtils.validationError(res, '令牌不能为空');
        return;
      }

      const payload = AuthUtils.verifyToken(token);
      if (!payload) {
        ResponseUtils.unauthorized(res, '无效的令牌');
        return;
      }

      const user = await UserModel.findById(payload.userId);
      if (!user) {
        ResponseUtils.unauthorized(res, '用户不存在');
        return;
      }

      ResponseUtils.success(res, {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          created_at: user.created_at
        }
      }, '令牌验证成功');

    } catch (error) {
      console.error('令牌验证错误:', error);
      ResponseUtils.serverError(res, '令牌验证失败');
    }
  }
}