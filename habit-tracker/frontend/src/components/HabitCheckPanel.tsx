import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Button } from './Button';
import { Modal } from './Modal';
import { Habit } from '../types';
import { useHabitStore } from '../store/habitStore';
import { useCheckInStore } from '../store/checkInStore';
import { formatDateChinese } from '../utils/date';
import AnimalIcon, { getAnimalByHabitId } from './AnimalIcons';
import { ParticleEffect } from './ParticleEffect';

interface HabitCheckPanelProps {
  selectedDate: Date;
  isOpen: boolean;
  onClose: () => void;
  onDataChange?: () => void;
}

const HabitCheckPanel: React.FC<HabitCheckPanelProps> = ({
  selectedDate,
  isOpen,
  onClose,
  onDataChange
}) => {
  const { habits, fetchHabits } = useHabitStore();
  const { 
    createCheckIn, 
    deleteCheckIn, 
    checkIns,
    isLoading 
  } = useCheckInStore();

  const [checkedHabits, setCheckedHabits] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [clickEffects, setClickEffects] = useState<Record<number, boolean>>({});
  const [successEffects, setSuccessEffects] = useState<Record<number, boolean>>({});
  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  useEffect(() => {
    if (isOpen) {
      fetchHabits();
      // 不再重新获取数据，依赖父组件已获取的月度数据
    }
  }, [isOpen, fetchHabits]);

  useEffect(() => {
    // 根据已有的打卡记录更新状态
    const todayCheckIns = checkIns.filter(checkIn => checkIn.check_date === dateStr);
    const checkedHabitIds = new Set(todayCheckIns.map(checkIn => checkIn.habit_id));
    const habitNotes: Record<number, string> = {};
    
    todayCheckIns.forEach(checkIn => {
      if (checkIn.notes) {
        habitNotes[checkIn.habit_id] = checkIn.notes;
      }
    });

    setCheckedHabits(checkedHabitIds);
    setNotes(habitNotes);
  }, [checkIns, dateStr]);

  const handleHabitToggle = async (habit: Habit) => {
    const isCurrentlyChecked = checkedHabits.has(habit.id);
    
    // 触发点击特效
    setClickEffects(prev => ({ ...prev, [habit.id]: true }));
    setTimeout(() => {
      setClickEffects(prev => ({ ...prev, [habit.id]: false }));
    }, 600);
    
    try {
      if (isCurrentlyChecked) {
        // 取消打卡
        await deleteCheckIn(habit.id, dateStr);
        setCheckedHabits(prev => {
          const newSet = new Set(prev);
          newSet.delete(habit.id);
          return newSet;
        });
        setNotes(prev => {
          const newNotes = { ...prev };
          delete newNotes[habit.id];
          return newNotes;
        });
      } else {
        // 添加打卡 - 触发成功特效
        await createCheckIn({
          habit_id: habit.id,
          check_date: dateStr,
          notes: notes[habit.id] || ''
        });
        setCheckedHabits(prev => new Set([...prev, habit.id]));
        
        // 触发成功庆祝特效
        setTimeout(() => {
          setSuccessEffects(prev => ({ ...prev, [habit.id]: true }));
          setTimeout(() => {
            setSuccessEffects(prev => ({ ...prev, [habit.id]: false }));
          }, 2000);
        }, 300);
      }
      
      // 通知父组件数据已更改，需要重新获取月度数据
      onDataChange?.();
    } catch (error) {
      console.error('打卡操作失败:', error);
    }
  };

  const handleNotesChange = (habitId: number, value: string) => {
    setNotes(prev => ({
      ...prev,
      [habitId]: value
    }));
  };

  // const isToday = format(new Date(), 'yyyy-MM-dd') === dateStr;
  const isFuture = new Date(selectedDate) > new Date();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center space-x-3">
          <AnimalIcon name="panda" size="lg" className="text-pink-500" />
          <span className="bg-gradient-to-r from-pink-600 to-pink-500 bg-clip-text text-transparent font-bold">
            {formatDateChinese(selectedDate)} - 习惯打卡
          </span>
          <AnimalIcon name="cat" size="lg" className="text-pink-400" />
        </div>
      }
      size="lg"
    >
      <div className="space-y-4 bg-gradient-to-br from-kawaii-cream via-pink-25 to-kawaii-lavender rounded-xl p-4">
        {isFuture && (
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AnimalIcon name="fox" size="md" className="text-orange-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-orange-800 font-medium">
                  🕐 这是未来的日期，小动物们还在等你呢！
                </p>
              </div>
            </div>
          </div>
        )}

        {habits.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-pink-400 mb-4">
              <AnimalIcon name="rabbit" size="xl" className="mx-auto text-pink-300" />
            </div>
            <h3 className="text-lg font-bold text-pink-800 mb-2">还没有小伙伴呢！</h3>
            <p className="text-sm text-pink-600 bg-white/50 rounded-full px-4 py-2 inline-block">
              🌟 快去创建一些可爱的习惯吧！
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map(habit => {
              const isChecked = checkedHabits.has(habit.id);
              const hasClickEffect = clickEffects[habit.id];
              const hasSuccessEffect = successEffects[habit.id];
              
              return (
                <div
                  key={habit.id}
                  className={`border-2 rounded-xl p-4 transition-all duration-500 transform hover:scale-[1.02] relative overflow-hidden ${
                    isChecked 
                      ? 'bg-gradient-to-r from-pink-50 to-kawaii-cream border-pink-300 shadow-lg' 
                      : 'bg-white border-pink-100 hover:border-pink-200 hover:shadow-md'
                  } ${
                    hasSuccessEffect ? 'animate-bounce shadow-2xl ring-4 ring-pink-400 ring-opacity-75 scale-105' : ''
                  }`}
                >
                  {/* 粒子特效 */}
                  <ParticleEffect isActive={hasSuccessEffect} />
                  
                  {/* 卡片成功庆祝特效 */}
                  {hasSuccessEffect && (
                    <>
                      {/* 发光背景 */}
                      <div className="absolute inset-0 bg-gradient-to-r from-pink-200 via-purple-200 to-yellow-200 opacity-30 animate-pulse rounded-xl"></div>
                      
                      {/* 成功文字动画 */}
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-10">
                        <div className="animate-bounce">
                          <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-yellow-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-xl border-2 border-white">
                            🎉 太棒了！完成打卡 🎉
                          </span>
                        </div>
                      </div>
                      
                      {/* 旋转光环 */}
                      <div className="absolute inset-0 border-4 border-yellow-400 rounded-xl opacity-60 animate-spin"></div>
                      <div className="absolute inset-2 border-2 border-pink-400 rounded-lg opacity-40 animate-ping"></div>
                    </>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`relative transition-transform duration-500 ${
                        hasSuccessEffect ? 'animate-spin scale-125' : ''
                      }`}>
                        <AnimalIcon 
                          name={getAnimalByHabitId(habit.id)} 
                          size="lg" 
                          checked={isChecked}
                          className={`transition-all duration-300 ${
                            isChecked ? 'text-pink-500' : 'text-gray-400'
                          } ${
                            hasSuccessEffect ? 'drop-shadow-lg filter hue-rotate-15' : ''
                          }`}
                        />
                        {isChecked && (
                          <div className="absolute -top-1 -right-1">
                            <span className={`text-xs transition-transform duration-300 ${
                              hasSuccessEffect ? 'animate-ping scale-150' : ''
                            }`}>✨</span>
                          </div>
                        )}
                        {hasSuccessEffect && (
                          <>
                            <div className="absolute -top-2 -left-2 animate-bounce delay-100">
                              <span className="text-lg">🎈</span>
                            </div>
                            <div className="absolute -bottom-1 -right-2 animate-bounce delay-200">
                              <span className="text-sm">🎆</span>
                            </div>
                          </>
                        )}
                      </div>
                      <div>
                        <h4 className={`font-bold ${isChecked ? 'text-pink-800' : 'text-gray-700'}`}>
                          {habit.name}
                        </h4>
                        {habit.description && (
                          <p className={`text-sm ${isChecked ? 'text-pink-600' : 'text-gray-500'}`}>
                            {habit.description}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="relative">
                      <Button
                        variant={isChecked ? "secondary" : "primary"}
                        size="sm"
                        onClick={() => handleHabitToggle(habit)}
                        disabled={isFuture || isLoading}
                        className={`transition-all duration-300 transform relative overflow-hidden ${
                          hasClickEffect ? 'animate-ping scale-110' : 'active:scale-95'
                        } ${
                          isChecked 
                            ? 'bg-gradient-to-r from-pink-200 to-pink-300 text-pink-800 hover:from-pink-300 hover:to-pink-400' 
                            : 'bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700'
                        } ${
                          hasClickEffect ? 'shadow-lg ring-4 ring-pink-400 ring-opacity-50' : ''
                        }`}
                      >
                      {isChecked ? (
                        <span className={`flex items-center space-x-1 transition-all duration-300 ${
                          hasSuccessEffect ? 'animate-pulse scale-110' : ''
                        }`}>
                          <span className="text-green-600 font-bold">✓</span>
                          <span>已打卡</span>
                          <AnimalIcon name="chick" size="sm" className={hasSuccessEffect ? 'animate-bounce' : ''} />
                        </span>
                      ) : (
                        <span className={`flex items-center space-x-1 transition-all duration-200 ${
                          hasClickEffect ? 'animate-pulse' : ''
                        }`}>
                          <AnimalIcon 
                            name="cat" 
                            size="sm" 
                            className={`text-white ${hasClickEffect ? 'animate-spin' : ''}`} 
                          />
                          <span className="font-medium">打卡</span>
                          {!hasClickEffect && <span className="text-lg">🚀</span>}
                        </span>
                      )}
                    </Button>
                    
                    {/* 点击波纹特效 */}
                    {hasClickEffect && (
                      <div className="absolute inset-0 rounded-lg bg-pink-400 opacity-30 animate-ping pointer-events-none"></div>
                    )}
                    
                    {/* 成功庆祝特效 */}
                    {hasSuccessEffect && (
                      <>
                        <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-400 to-pink-500 opacity-40 animate-pulse pointer-events-none"></div>
                        <div className="absolute -top-2 -right-2 animate-bounce">
                          <span className="text-2xl">🎉</span>
                        </div>
                        <div className="absolute -top-1 -left-1 animate-spin">
                          <span className="text-lg">✨</span>
                        </div>
                      </>
                    )}
                  </div>
                  </div>

                  {/* 备注输入框 */}
                  {(isChecked || notes[habit.id]) && !isFuture && (
                    <div className="mt-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <AnimalIcon name="pig" size="sm" className="text-pink-400" />
                        <span className="text-sm font-medium text-pink-700">小笔记：</span>
                      </div>
                      <textarea
                        placeholder="📝 记录一下今天的小收获吧..."
                        value={notes[habit.id] || ''}
                        onChange={(e) => handleNotesChange(habit.id, e.target.value)}
                        className="w-full px-4 py-3 text-sm border-2 border-pink-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-300 resize-none bg-gradient-to-br from-white to-kawaii-cream placeholder-pink-400"
                        rows={2}
                        disabled={isLoading}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-between items-center pt-4 border-t border-pink-200 bg-gradient-to-r from-kawaii-mint to-kawaii-sky rounded-b-xl px-4 py-3">
          <div className="flex items-center space-x-2">
            <AnimalIcon name="bear" size="sm" className="text-pink-400" />
            <span className="text-sm text-pink-700 font-medium">今天也要加油哦！</span>
            <AnimalIcon name="rabbit" size="sm" className="text-pink-400" />
          </div>
          <Button 
            variant="secondary" 
            onClick={onClose}
            className="bg-white/70 backdrop-blur-sm border-pink-200 text-pink-700 hover:bg-pink-50"
          >
            <span className="flex items-center space-x-1">
              <AnimalIcon name="fox" size="sm" />
              <span>关闭</span>
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default HabitCheckPanel;