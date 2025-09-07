import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export class ResponseUtils {
  static success<T>(res: Response, data: T, message = '操作成功', statusCode = 200): Response {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    } as ApiResponse<T>);
  }

  static error(res: Response, message: string, statusCode = 400, error?: string): Response {
    return res.status(statusCode).json({
      success: false,
      message,
      error,
    } as ApiResponse);
  }

  static created<T>(res: Response, data: T, message = '创建成功'): Response {
    return ResponseUtils.success(res, data, message, 201);
  }

  static notFound(res: Response, message = '资源不存在'): Response {
    return ResponseUtils.error(res, message, 404);
  }

  static unauthorized(res: Response, message = '未授权访问'): Response {
    return ResponseUtils.error(res, message, 401);
  }

  static forbidden(res: Response, message = '禁止访问'): Response {
    return ResponseUtils.error(res, message, 403);
  }

  static serverError(res: Response, message = '服务器内部错误', error?: string): Response {
    return ResponseUtils.error(res, message, 500, error);
  }

  static validationError(res: Response, message = '参数验证失败', error?: string): Response {
    return ResponseUtils.error(res, message, 422, error);
  }
}