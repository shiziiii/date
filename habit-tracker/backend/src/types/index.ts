export interface User {
  id: number;
  username: string;
  email: string;
  password_hash?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserData {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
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
  created_at: Date;
  updated_at: Date;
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

export interface CheckIn {
  id: number;
  habit_id: number;
  check_date: string; // YYYY-MM-DD format
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateCheckInData {
  habit_id: number;
  check_date: string;
  notes?: string;
}

export interface HabitWithStats extends Habit {
  total_check_ins: number;
  current_streak: number;
  longest_streak: number;
}

export interface AuthRequest extends Request {
  user?: User;
}

export interface JWTPayload {
  userId: number;
  email: string;
}