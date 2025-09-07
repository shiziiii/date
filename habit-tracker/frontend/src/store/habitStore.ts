import { create } from 'zustand';
import { Habit, HabitWithStats, CreateHabitData, UpdateHabitData } from '../types';
import { ApiClient } from '../utils/api';

interface HabitState {
  habits: Habit[];
  habitsWithStats: HabitWithStats[];
  selectedHabit: Habit | null;
  isLoading: boolean;
  error: string | null;
}

interface HabitActions {
  fetchHabits: () => Promise<void>;
  fetchHabitsWithStats: () => Promise<void>;
  createHabit: (data: CreateHabitData) => Promise<void>;
  updateHabit: (id: number, data: UpdateHabitData) => Promise<void>;
  deleteHabit: (id: number) => Promise<void>;
  restoreHabit: (id: number) => Promise<void>;
  setSelectedHabit: (habit: Habit | null) => void;
  clearError: () => void;
}

interface HabitStore extends HabitState, HabitActions {}

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],
  habitsWithStats: [],
  selectedHabit: null,
  isLoading: false,
  error: null,

  fetchHabits: async () => {
    try {
      set({ isLoading: true, error: null });
      const habits = await ApiClient.get<Habit[]>('/habits');
      set({ habits, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '获取习惯列表失败'
      });
    }
  },

  fetchHabitsWithStats: async () => {
    try {
      set({ isLoading: true, error: null });
      const habitsWithStats = await ApiClient.get<HabitWithStats[]>('/habits/stats');
      set({ habitsWithStats, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '获取习惯统计失败'
      });
    }
  },

  createHabit: async (data: CreateHabitData) => {
    try {
      set({ isLoading: true, error: null });
      await ApiClient.post<Habit>('/habits', data);
      
      // 重新获取习惯列表
      await get().fetchHabits();
      await get().fetchHabitsWithStats();
      
      set({ isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '创建习惯失败'
      });
      throw error;
    }
  },

  updateHabit: async (id: number, data: UpdateHabitData) => {
    try {
      set({ isLoading: true, error: null });
      const updatedHabit = await ApiClient.put<Habit>(`/habits/${id}`, data);
      
      // 更新本地状态
      set(state => ({
        habits: state.habits.map(h => h.id === id ? updatedHabit : h),
        selectedHabit: state.selectedHabit?.id === id ? updatedHabit : state.selectedHabit,
        isLoading: false
      }));
      
      // 重新获取统计数据
      await get().fetchHabitsWithStats();
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '更新习惯失败'
      });
      throw error;
    }
  },

  deleteHabit: async (id: number) => {
    try {
      set({ isLoading: true, error: null });
      await ApiClient.delete(`/habits/${id}`);
      
      // 从本地状态中移除
      set(state => ({
        habits: state.habits.filter(h => h.id !== id),
        habitsWithStats: state.habitsWithStats.filter(h => h.id !== id),
        selectedHabit: state.selectedHabit?.id === id ? null : state.selectedHabit,
        isLoading: false
      }));
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '删除习惯失败'
      });
      throw error;
    }
  },

  restoreHabit: async (id: number) => {
    try {
      set({ isLoading: true, error: null });
      await ApiClient.patch(`/habits/${id}/restore`);
      
      // 重新获取习惯列表
      await get().fetchHabits();
      await get().fetchHabitsWithStats();
      
      set({ isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '恢复习惯失败'
      });
      throw error;
    }
  },

  setSelectedHabit: (habit: Habit | null) => {
    set({ selectedHabit: habit });
  },

  clearError: () => {
    set({ error: null });
  }
}));