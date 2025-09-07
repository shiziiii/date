import React, { useState, useEffect } from 'react';
import { format, addMonths, subMonths } from 'date-fns';
import Calendar from '../components/Calendar';
import HabitCheckPanel from '../components/HabitCheckPanel';
import { useHabitStore } from '../store/habitStore';
import { useCheckInStore } from '../store/checkInStore';
import { Button } from '../components/Button';
import AnimalIcon, { getAnimalByHabitId } from '../components/AnimalIcons';

const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showCheckPanel, setShowCheckPanel] = useState(false);
  
  const { habits, fetchHabits } = useHabitStore();
  const { checkIns, fetchCheckInsByDateRange } = useCheckInStore();

  // 获取当前月份的开始和结束日期
  const monthStart = format(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), 'yyyy-MM-dd');
  const monthEnd = format(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0), 'yyyy-MM-dd');

  useEffect(() => {
    fetchHabits();
    fetchCheckInsByDateRange(monthStart, monthEnd);
  }, [fetchHabits, fetchCheckInsByDateRange, monthStart, monthEnd]);

  // 处理月份切换
  const handlePrevMonth = () => {
    setCurrentDate(prev => subMonths(prev, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => addMonths(prev, 1));
  };

  // 处理日期选择
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setShowCheckPanel(true);
  };

  // 组织打卡数据按日期分组
  const checkInsByDate = checkIns.reduce((acc, checkIn) => {
    if (!acc[checkIn.check_date]) {
      acc[checkIn.check_date] = [];
    }
    acc[checkIn.check_date].push(checkIn);
    return acc;
  }, {} as Record<string, any[]>);

  // 快速打卡今日
  const handleQuickCheckToday = () => {
    const today = new Date();
    setSelectedDate(today);
    setShowCheckPanel(true);
  };

  // 处理打卡数据变更，重新获取月度数据
  const handleDataChange = () => {
    const monthStart = format(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), 'yyyy-MM-dd');
    const monthEnd = format(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0), 'yyyy-MM-dd');
    fetchCheckInsByDateRange(monthStart, monthEnd);
  };

  return (
    <div className="space-y-6">
      {/* 页面标题和快速操作 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">日历打卡</h1>
        <div className="flex items-center space-x-3">
          <Button
            variant="primary"
            onClick={handleQuickCheckToday}
            size="sm"
          >
            今日打卡
          </Button>
          <div className="text-sm text-gray-500">
            本月共打卡 {checkIns.length} 次
          </div>
        </div>
      </div>

      {/* 使用说明 */}
      <div className="bg-gradient-to-r from-pink-50 to-purple-50 border-2 border-pink-200 rounded-xl p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <div className="h-6 w-6 text-pink-500 flex items-center justify-center">
              💡
            </div>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-bold text-pink-800 flex items-center space-x-2">
              <span>使用说明</span>
              <span>🌟</span>
            </h3>
            <div className="mt-2 text-sm text-pink-700">
              <ul className="space-y-1">
                <li className="flex items-center space-x-2">
                  <span className="text-pink-500">🐱</span>
                  <span>点击日历中的日期可以查看或管理当天的打卡记录</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-pink-500">🌈</span>
                  <span>可爱动物图标表示不同习惯的打卡状态</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-pink-500">👑</span>
                  <span>数字徽章显示当天的总打卡次数</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-pink-500">⏰</span>
                  <span>只能为今天和过去的日期打卡</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 习惯图例 */}
      {habits.length > 0 && (
        <div className="bg-gradient-to-r from-pink-50 to-kawaii-cream rounded-xl shadow-md border-2 border-pink-200 p-4">
          <h3 className="text-sm font-bold text-pink-800 mb-4 flex items-center space-x-2">
            <span>🌸</span>
            <span>习惯图例</span>
            <span>🌸</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {habits.map(habit => (
              <div key={habit.id} className="flex items-center space-x-2 bg-white/70 rounded-lg p-2 shadow-sm border border-pink-100 hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-center">
                  <AnimalIcon 
                    name={getAnimalByHabitId(habit.id)}
                    size="sm"
                    checked={true}
                    style={{ 
                      color: habit.color,
                      filter: `drop-shadow(0 0 3px ${habit.color}40)` 
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-pink-700 truncate flex-1">{habit.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 日历组件 */}
      <Calendar
        currentDate={currentDate}
        onDateSelect={handleDateSelect}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        selectedDate={selectedDate}
        checkInData={checkInsByDate}
        habits={habits}
      />

      {/* 打卡面板 */}
      {selectedDate && (
        <HabitCheckPanel
          selectedDate={selectedDate}
          isOpen={showCheckPanel}
          onClose={() => setShowCheckPanel(false)}
          onDataChange={handleDataChange}
        />
      )}
    </div>
  );
};

export default CalendarPage;