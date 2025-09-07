import { create } from 'zustand';
import { CheckIn, CreateCheckInData } from '../types';
import { ApiClient } from '../utils/api';
import { getTodayString } from '../utils/date';

interface CheckInState {
  checkIns: CheckIn[];
  todayCheckIns: CheckIn[];
  habitCheckIns: Record<number, CheckIn[]>; // habitId -> CheckIn[]
  isLoading: boolean;
  error: string | null;
}

interface CheckInActions {
  fetchTodayCheckIns: () => Promise<void>;
  fetchCheckInsByHabit: (habitId: number, startDate?: string, endDate?: string) => Promise<void>;
  fetchCheckInsByDateRange: (startDate: string, endDate: string) => Promise<void>;
  createCheckIn: (data: CreateCheckInData) => Promise<void>;
  deleteCheckIn: (habitId: number, checkDate: string) => Promise<void>;
  updateCheckInNotes: (checkInId: number, notes: string) => Promise<void>;
  clearError: () => void;
}

interface CheckInStore extends CheckInState, CheckInActions {}

export const useCheckInStore = create<CheckInStore>((set) => ({
  checkIns: [],
  todayCheckIns: [],
  habitCheckIns: {},
  isLoading: false,
  error: null,

  fetchTodayCheckIns: async () => {
    try {
      set({ isLoading: true, error: null });
      const todayCheckIns = await ApiClient.get<CheckIn[]>('/checkins/today');
      set({ todayCheckIns, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '获取今日打卡失败'
      });
    }
  },

  fetchCheckInsByHabit: async (habitId: number, startDate?: string, endDate?: string) => {
    try {
      set({ isLoading: true, error: null });
      const params: any = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      
      const checkIns = await ApiClient.get<CheckIn[]>(`/checkins/habit/${habitId}`, params);
      
      set(state => ({
        habitCheckIns: {
          ...state.habitCheckIns,
          [habitId]: checkIns
        },
        isLoading: false
      }));
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '获取打卡记录失败'
      });
    }
  },

  fetchCheckInsByDateRange: async (startDate: string, endDate: string) => {
    try {
      set({ isLoading: true, error: null });
      const checkIns = await ApiClient.get<CheckIn[]>('/checkins/range', {
        start_date: startDate,
        end_date: endDate
      });
      set({ checkIns, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '获取打卡记录失败'
      });
    }
  },

  createCheckIn: async (data: CreateCheckInData) => {
    try {
      set({ isLoading: true, error: null });
      const newCheckIn = await ApiClient.post<CheckIn>('/checkins', data);
      
      // 更新本地状态
      set(state => {
        const updatedHabitCheckIns = { ...state.habitCheckIns };
        if (updatedHabitCheckIns[data.habit_id]) {
          updatedHabitCheckIns[data.habit_id] = [
            newCheckIn,
            ...updatedHabitCheckIns[data.habit_id]
          ];
        }
        
        const updatedTodayCheckIns = data.check_date === getTodayString() 
          ? [...state.todayCheckIns, newCheckIn]
          : state.todayCheckIns;
        
        // 确保新的打卡记录添加到checkIns数组中，并去重
        const existingCheckInIndex = state.checkIns.findIndex(
          checkIn => checkIn.habit_id === data.habit_id && checkIn.check_date === data.check_date
        );
        
        let updatedCheckIns;
        if (existingCheckInIndex >= 0) {
          // 如果已存在，替换
          updatedCheckIns = [...state.checkIns];
          updatedCheckIns[existingCheckInIndex] = newCheckIn;
        } else {
          // 如果不存在，添加到开头
          updatedCheckIns = [newCheckIn, ...state.checkIns];
        }
        
        return {
          habitCheckIns: updatedHabitCheckIns,
          todayCheckIns: updatedTodayCheckIns,
          checkIns: updatedCheckIns,
          isLoading: false
        };
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '打卡失败'
      });
      throw error;
    }
  },

  deleteCheckIn: async (habitId: number, checkDate: string) => {
    try {
      set({ isLoading: true, error: null });
      await ApiClient.delete(`/checkins/habit/${habitId}/date/${checkDate}`);
      
      // 从本地状态中移除
      set(state => {
        const updatedHabitCheckIns = { ...state.habitCheckIns };
        if (updatedHabitCheckIns[habitId]) {
          updatedHabitCheckIns[habitId] = updatedHabitCheckIns[habitId].filter(
            checkIn => checkIn.check_date !== checkDate
          );
        }
        
        const updatedTodayCheckIns = checkDate === getTodayString()
          ? state.todayCheckIns.filter(checkIn => 
              !(checkIn.habit_id === habitId && checkIn.check_date === checkDate)
            )
          : state.todayCheckIns;
        
        const updatedCheckIns = state.checkIns.filter(
          checkIn => !(checkIn.habit_id === habitId && checkIn.check_date === checkDate)
        );
        
        return {
          habitCheckIns: updatedHabitCheckIns,
          todayCheckIns: updatedTodayCheckIns,
          checkIns: updatedCheckIns,
          isLoading: false
        };
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '取消打卡失败'
      });
      throw error;
    }
  },

  updateCheckInNotes: async (checkInId: number, notes: string) => {
    try {
      set({ isLoading: true, error: null });
      await ApiClient.patch(`/checkins/${checkInId}/notes`, { notes });
      
      // 更新本地状态
      set(state => {
        const updateCheckInNotes = (checkIns: CheckIn[]) => 
          checkIns.map(checkIn => 
            checkIn.id === checkInId ? { ...checkIn, notes } : checkIn
          );
        
        const updatedHabitCheckIns = { ...state.habitCheckIns };
        Object.keys(updatedHabitCheckIns).forEach(habitId => {
          updatedHabitCheckIns[parseInt(habitId)] = updateCheckInNotes(
            updatedHabitCheckIns[parseInt(habitId)]
          );
        });
        
        return {
          habitCheckIns: updatedHabitCheckIns,
          todayCheckIns: updateCheckInNotes(state.todayCheckIns),
          checkIns: updateCheckInNotes(state.checkIns),
          isLoading: false
        };
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : '更新备注失败'
      });
      throw error;
    }
  },

  clearError: () => {
    set({ error: null });
  }
}));