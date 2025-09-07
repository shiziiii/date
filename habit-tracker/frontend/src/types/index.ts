export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface Habit {
  id: number;
  user_id: number;
  name: string;
  description?: string;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateHabitData {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateHabitData {
  name?: string;
  description?: string;
  color?: string;
  is_active?: boolean;
}

export interface HabitWithStats extends Habit {
  total_check_ins: number;
  current_streak: number;
  longest_streak: number;
}

export interface CheckIn {
  id: number;
  habit_id: number;
  check_date: string; // YYYY-MM-DD format
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCheckInData {
  habit_id: number;
  check_date: string;
  notes?: string;
}

export interface OverallStats {
  totalHabits: number;
  totalCheckIns: number;
  averageStreaks: number;
  todayCheckIns: number;
  checkInRate: number;
}

export interface MonthlyStats {
  year: number;
  month: number;
  dailyData: DailyStats[];
  summary: {
    totalCheckIns: number;
    totalPossibleCheckIns: number;
    completionRate: number;
    totalHabits: number;
  };
}

export interface DailyStats {
  date: string;
  checkIns: number;
  totalHabits: number;
  completionRate: number;
}

export interface HabitTrend {
  habit: {
    id: number;
    name: string;
    color: string;
  };
  stats: {
    totalCheckIns: number;
    completionRate: number;
    currentStreak: number;
    longestStreak: number;
  };
  dailyData: {
    date: string;
    checked: boolean;
  }[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// 全局状态类型
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface HabitState {
  habits: Habit[];
  selectedHabit: Habit | null;
  isLoading: boolean;
}

export interface CheckInState {
  checkIns: CheckIn[];
  todayCheckIns: CheckIn[];
  isLoading: boolean;
}