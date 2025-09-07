import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// 创建axios实例
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加认证token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 统一处理响应
api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    return response;
  },
  (error) => {
    // 处理401未授权错误
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // 统一错误格式
    const errorMessage = error.response?.data?.message || error.message || '网络错误';
    return Promise.reject(new Error(errorMessage));
  }
);

// API工具类
export class ApiClient {
  // GET请求
  static async get<T>(url: string, params?: any): Promise<T> {
    try {
      const response = await api.get<ApiResponse<T>>(url, { params });
      if (response.data.success) {
        return response.data.data as T;
      }
      throw new Error(response.data.message);
    } catch (error) {
      throw error;
    }
  }

  // POST请求
  static async post<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await api.post<ApiResponse<T>>(url, data);
      if (response.data.success) {
        return response.data.data as T;
      }
      throw new Error(response.data.message);
    } catch (error) {
      throw error;
    }
  }

  // PUT请求
  static async put<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await api.put<ApiResponse<T>>(url, data);
      if (response.data.success) {
        return response.data.data as T;
      }
      throw new Error(response.data.message);
    } catch (error) {
      throw error;
    }
  }

  // PATCH请求
  static async patch<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await api.patch<ApiResponse<T>>(url, data);
      if (response.data.success) {
        return response.data.data as T;
      }
      throw new Error(response.data.message);
    } catch (error) {
      throw error;
    }
  }

  // DELETE请求
  static async delete<T>(url: string): Promise<T> {
    try {
      const response = await api.delete<ApiResponse<T>>(url);
      if (response.data.success) {
        return response.data.data as T;
      }
      throw new Error(response.data.message);
    } catch (error) {
      throw error;
    }
  }
}

export default api;