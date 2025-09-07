import React, { useState, useEffect } from 'react';
import { Button } from '../components/Button';
import CreateHabitModal from '../components/CreateHabitModal';
import { useHabitStore } from '../store/habitStore';
import { formatDateChinese } from '../utils/date';

const HabitsPage: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { habits, fetchHabits, deleteHabit, isLoading } = useHabitStore();

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const handleDeleteHabit = async (habitId: number) => {
    if (window.confirm('确定要删除这个习惯吗？这会同时删除所有相关的打卡记录。')) {
      try {
        await deleteHabit(habitId);
      } catch (error) {
        console.error('删除习惯失败:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">习惯管理</h1>
        <Button
          onClick={() => setShowCreateModal(true)}
          variant="primary"
        >
          创建新习惯
        </Button>
      </div>

      {/* 使用说明 */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">使用提示</h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>在这里创建和管理你的习惯，然后在日历页面进行打卡记录。每个习惯都有独特的颜色标识，便于在日历中区分。</p>
            </div>
          </div>
        </div>
      </div>

      {/* 习惯列表 */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-gray-500">加载中...</p>
        </div>
      ) : habits.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M12 12h.01M12 16h.01" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">还没有任何习惯</h3>
          <p className="text-gray-500 mb-6">创建第一个习惯，开始你的自我提升之旅！</p>
          <Button
            onClick={() => setShowCreateModal(true)}
            variant="primary"
          >
            创建第一个习惯
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {habits.map(habit => (
            <div
              key={habit.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div
                    className="w-6 h-6 rounded-full flex-shrink-0"
                    style={{ backgroundColor: habit.color }}
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-1">
                      {habit.name}
                    </h3>
                    {habit.description && (
                      <p className="text-gray-600 mb-3">{habit.description}</p>
                    )}
                    <div className="flex items-center text-sm text-gray-500 space-x-4">
                      <span>创建时间: {formatDateChinese(habit.created_at)}</span>
                      <span>颜色: {habit.color}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteHabit(habit.id)}
                  >
                    删除
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 创建习惯模态框 */}
      <CreateHabitModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
};

export default HabitsPage;