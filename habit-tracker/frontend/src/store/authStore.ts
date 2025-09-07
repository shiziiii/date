import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, User, LoginData, RegisterData } from '../types';
import { ApiClient } from '../utils/api';

interface AuthActions {
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  getCurrentUser: () => Promise<void>;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
}

interface AuthStore extends AuthState, AuthActions {
  error: string | null;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (data: LoginData) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await ApiClient.post<{ token: string; user: User }>('/auth/login', data);
          
          const { token, user } = response;
          
          // 保存到localStorage
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null
          });
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : '登录失败'
          });
          throw error;
        }
      },

      register: async (data: RegisterData) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await ApiClient.post<{ token: string; user: User }>('/auth/register', data);
          
          const { token, user } = response;
          
          // 保存到localStorage
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null
          });
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : '注册失败'
          });
          throw error;
        }
      },

      logout: () => {
        // 清除localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null
        });
      },

      getCurrentUser: async () => {
        try {
          set({ isLoading: true });
          
          const user = await ApiClient.get<User>('/auth/me');
          
          set({
            user,
            isLoading: false
          });
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : '获取用户信息失败'
          });
          // 如果获取用户信息失败，可能token已过期
          get().logout();
        }
      },

      clearError: () => {
        set({ error: null });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      }),
      onRehydrateStorage: () => (state) => {
        // 重新水化时，检查token是否还存在
        if (state) {
          const token = localStorage.getItem('token');
          const user = localStorage.getItem('user');
          
          if (token && user) {
            state.token = token;
            state.user = JSON.parse(user);
            state.isAuthenticated = true;
          } else {
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
          }
        }
      }
    }
  )
);