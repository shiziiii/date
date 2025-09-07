import React, { useState, useEffect } from 'react';
import { format, isToday } from 'date-fns';
import { getCalendarDates, isDateInMonth, getMonthName } from '../utils/date';
import { cn } from '../utils/cn';
import AnimalIcon, { getAnimalByHabitId } from './AnimalIcons';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  checkIns: number;
  habits: Array<{
    id: number;
    name: string;
    color: string;
    isChecked: boolean;
  }>;
}

interface CalendarProps {
  currentDate: Date;
  onDateSelect?: (date: Date) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  selectedDate?: Date | null;
  checkInData?: Record<string, any[]>;
  habits?: Array<{
    id: number;
    name: string;
    color: string;
  }>;
}

const Calendar: React.FC<CalendarProps> = ({
  currentDate,
  onDateSelect,
  onPrevMonth,
  onNextMonth,
  selectedDate,
  checkInData = {},
  habits = []
}) => {
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);

  useEffect(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const dates = getCalendarDates(year, month);

    const days: CalendarDay[] = dates.map(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayCheckIns = checkInData[dateStr] || [];
      
      return {
        date,
        isCurrentMonth: isDateInMonth(date, year, month),
        isToday: isToday(date),
        checkIns: dayCheckIns.length,
        habits: habits.map(habit => ({
          ...habit,
          isChecked: dayCheckIns.some(checkIn => checkIn.habit_id === habit.id)
        }))
      };
    });

    setCalendarDays(days);
  }, [currentDate, checkInData, habits]);

  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

  const handleDateClick = (date: Date) => {
    if (onDateSelect) {
      onDateSelect(date);
    }
  };

  return (
    <div className="bg-gradient-to-br from-pink-50 via-kawaii-cream to-kawaii-cherry rounded-xl shadow-2xl border-2 border-pink-200 relative overflow-hidden shadow-pink-100/50">
      {/* 装饰背景元素 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* 飘浮花瓣 */}
        <div className="absolute top-4 left-4 text-pink-200 text-lg animate-float opacity-60">🌸</div>
        <div className="absolute top-8 right-12 text-pink-300 text-sm animate-bounce delay-100 opacity-70">💕</div>
        <div className="absolute top-16 left-1/3 text-yellow-200 text-xs animate-ping delay-200 opacity-50">✨</div>
        <div className="absolute bottom-8 right-8 text-pink-200 text-lg animate-float delay-300 opacity-60">🌺</div>
        <div className="absolute bottom-12 left-8 text-purple-200 text-sm animate-bounce delay-400 opacity-70">💫</div>
        <div className="absolute top-1/2 right-4 text-pink-300 text-xs animate-ping delay-500 opacity-50">🌟</div>
        <div className="absolute bottom-4 left-1/2 text-rose-200 text-lg animate-float delay-600 opacity-60">🦋</div>
        
        {/* 渐变装饰圆圈 */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-pink-100/30 to-transparent rounded-full -translate-x-16 -translate-y-16 animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-tl from-purple-100/30 to-transparent rounded-full translate-x-12 translate-y-12 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-16 h-16 bg-gradient-to-r from-yellow-100/20 to-pink-100/20 rounded-full -translate-x-8 -translate-y-8 animate-ping delay-2000 opacity-50"></div>
      </div>
      
      {/* 日历头部 */}
      <div className="flex items-center justify-between p-4 border-b-2 border-pink-200 bg-gradient-to-r from-pink-100 to-pink-50 backdrop-blur-sm">
        <button
          onClick={onPrevMonth}
          className="p-3 hover:bg-pink-100 rounded-xl transition-all duration-300 transform hover:scale-110 shadow-md bg-white/70 border border-pink-200"
        >
          <svg className="w-5 h-5 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <div className="text-center bg-gradient-to-r from-pink-200 to-pink-100 px-6 py-2 rounded-full shadow-md border border-pink-300">
          <h2 className="text-lg font-bold text-pink-800 tracking-wide">
            🌸 {currentDate.getFullYear()}年 {getMonthName(currentDate.getMonth() + 1)} 🌸
          </h2>
        </div>
        
        <button
          onClick={onNextMonth}
          className="p-3 hover:bg-pink-100 rounded-xl transition-all duration-300 transform hover:scale-110 shadow-md bg-white/70 border border-pink-200"
        >
          <svg className="w-5 h-5 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* 星期标题 */}
      <div className="grid grid-cols-7 border-b-2 border-pink-200 bg-gradient-to-r from-pink-100 to-kawaii-peach">
        {weekdays.map((day) => (
          <div
            key={day}
            className="p-3 text-center text-sm font-bold text-pink-700 hover:text-pink-800 hover:bg-pink-50 transition-all duration-200"
          >
            <span className="inline-block transform hover:scale-110 transition-transform duration-200">
              {day}
            </span>
          </div>
        ))}
      </div>

      {/* 日历网格 */}
      <div className="grid grid-cols-7">
        {calendarDays.map((day) => (
          <div
            key={format(day.date, 'yyyy-MM-dd')}
            className={cn(
              'min-h-[80px] sm:min-h-[90px] md:min-h-[100px] p-1 sm:p-2 border-2 border-pink-100 cursor-pointer transition-all duration-300 hover:shadow-lg transform hover:scale-105 relative overflow-hidden group',
              !day.isCurrentMonth && 'text-pink-300 bg-gradient-to-br from-pink-25 to-white opacity-60',
              day.isCurrentMonth && 'bg-gradient-to-br from-white via-pink-25 to-kawaii-cream hover:from-pink-50 hover:to-pink-100',
              day.isToday && 'bg-gradient-to-br from-pink-200 via-pink-100 to-pink-50 border-pink-400 shadow-lg ring-2 ring-pink-300 ring-opacity-50',
              selectedDate && format(selectedDate, 'yyyy-MM-dd') === format(day.date, 'yyyy-MM-dd') && 'bg-gradient-to-br from-pink-300 via-pink-200 to-pink-100 border-pink-500 shadow-xl ring-2 ring-pink-400',
              day.checkIns > 0 && 'bg-gradient-to-br from-kawaii-cherry via-pink-50 to-kawaii-rose shadow-md border-pink-300'
            )}
            onClick={() => handleDateClick(day.date)}
          >
            {/* 日期格子装饰 - 简化版 */}
            {day.isToday && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1 left-1 text-xs text-white opacity-60 animate-pulse">👑</div>
              </div>
            )}
            <div className="flex flex-col h-full relative z-10">
              {/* 日期数字 */}
              <div className="flex items-center justify-between mb-2">
                <span className={cn(
                  'text-sm font-bold transition-all duration-300 relative',
                  day.isToday 
                    ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shadow-lg animate-pulse transform hover:scale-110' 
                    : day.checkIns > 0
                      ? 'text-pink-700 bg-pink-100 rounded-full w-6 h-6 flex items-center justify-center shadow-sm'
                      : 'text-pink-600 hover:text-pink-800 hover:bg-pink-50 rounded-full w-6 h-6 flex items-center justify-center'
                )}>
                  {day.date.getDate()}
                  {day.isToday && (
                    <div className="absolute inset-0 bg-pink-400 rounded-full animate-ping opacity-40"></div>
                  )}
                </span>
                {day.checkIns > 0 && (
                  <div className="relative">
                    <span className="text-xs bg-gradient-to-r from-pink-400 to-pink-500 text-white px-2 py-1 rounded-full font-bold shadow-md animate-bounce-slow flex items-center space-x-1">
                      <span>👑</span>
                      <span>{day.checkIns}</span>
                    </span>
                    <div className="absolute inset-0 bg-pink-300 rounded-full animate-ping opacity-40"></div>
                  </div>
                )}
              </div>

              {/* 习惯打卡点 - 可爱动物图标 */}
              <div className="flex flex-wrap gap-0.5 sm:gap-1">
                {day.habits.slice(0, 6).map(habit => (
                  <div
                    key={habit.id}
                    className={cn(
                      'transition-all duration-500 relative group hover:scale-125',
                      habit.isChecked 
                        ? 'opacity-100 scale-110 drop-shadow-lg animate-float' 
                        : 'opacity-60 scale-90 hover:opacity-80'
                    )}
                    title={`${habit.name} - ${habit.isChecked ? '✨已完成✨' : '💭未完成'}`}
                  >
                    <div className={cn(
                      'rounded-full transition-all duration-500',
                      habit.isChecked 
                        ? 'bg-gradient-to-r from-pink-200 via-yellow-200 to-pink-200 p-0.5 animate-rainbow ring-2 ring-pink-300 ring-opacity-60' 
                        : 'bg-pink-50 p-0.5 border border-pink-200'
                    )}>
                      <AnimalIcon 
                        name={getAnimalByHabitId(habit.id)}
                        size="md"
                        checked={habit.isChecked}
                        className={cn(
                          'transition-all duration-500 rounded-full',
                          habit.isChecked 
                            ? 'drop-shadow-md transform hover:rotate-12 animate-pulse-slow' 
                            : 'opacity-70 hover:opacity-90'
                        )}
                        style={{
                          color: habit.isChecked ? habit.color : '#EC4899',
                          filter: habit.isChecked 
                            ? `drop-shadow(0 0 6px ${habit.color}60) brightness(1.2) saturate(1.3)` 
                            : 'grayscale(40%) brightness(0.9)'
                        }}
                      />
                    </div>
                    {/* 打卡成功装饰 - 简化版 */}
                    {habit.isChecked && (
                      <div className="absolute inset-0 rounded-full bg-pink-400 opacity-10 animate-pulse"></div>
                    )}
                    {/* 未打卡提示 */}
                    {!habit.isChecked && (
                      <div className="absolute inset-0 rounded-full border-2 border-pink-300 border-dashed opacity-0 group-hover:opacity-60 animate-ping-slow transition-opacity duration-300"></div>
                    )}
                  </div>
                ))}
                {day.habits.length > 6 && (
                  <div className="relative group">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-r from-pink-300 via-purple-300 to-pink-400 flex items-center justify-center border-2 border-white shadow-lg animate-pulse hover:animate-bounce transition-all duration-300 transform hover:scale-110">
                      <span className="text-xs text-white font-bold">+{day.habits.length - 6}</span>
                    </div>
                    <div className="absolute inset-0 rounded-full border-2 border-pink-400 animate-ping opacity-60"></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Calendar;