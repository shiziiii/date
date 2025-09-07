import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Input';
import { CreateHabitData } from '../types';
import { useHabitStore } from '../store/habitStore';
import AnimalIcon, { AnimalSelector, getRandomAnimal } from './AnimalIcons';

interface CreateHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const predefinedColors = [
  '#EC4899', '#F472B6', '#BE185D', '#F9A8D4',
  '#EF4444', '#F97316', '#F59E0B', '#84CC16',
  '#10B981', '#06B6D4', '#3B82F6', '#8B5CF6'
];

const CreateHabitModal: React.FC<CreateHabitModalProps> = ({ isOpen, onClose }) => {
  const { createHabit, isLoading, error } = useHabitStore();
  const [formData, setFormData] = useState<CreateHabitData & { animal?: string }>({
    name: '',
    description: '',
    color: '#ec4899',
    animal: getRandomAnimal()
  });
  const [formErrors, setFormErrors] = useState<Partial<CreateHabitData>>({});

  const handleInputChange = (field: keyof (CreateHabitData & { animal?: string }), value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // 清除错误
    if (formErrors[field as keyof CreateHabitData]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<CreateHabitData> = {};
    
    if (!formData.name.trim()) {
      errors.name = '习惯名称不能为空';
    } else if (formData.name.length > 50) {
      errors.name = '习惯名称不能超过50个字符';
    }
    
    if (formData.description && formData.description.length > 200) {
      errors.description = '习惯描述不能超过200个字符';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      await createHabit({
        name: formData.name.trim(),
        description: formData.description?.trim() || undefined,
        color: formData.color
      });
      
      // 重置表单
      setFormData({
        name: '',
        description: '',
        color: '#ec4899',
        animal: getRandomAnimal()
      });
      setFormErrors({});
      onClose();
    } catch (error) {
      // 错误已在store中处理
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      description: '',
      color: '#ec4899',
      animal: getRandomAnimal()
    });
    setFormErrors({});
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        <div className="flex items-center space-x-3">
          <AnimalIcon name={formData.animal || 'cat'} size="lg" className="text-pink-500" />
          <span className="bg-gradient-to-r from-pink-600 to-pink-500 bg-clip-text text-transparent font-bold">
            创建新习惯
          </span>
          <AnimalIcon name="chick" size="md" className="text-pink-400" />
        </div>
      }
      size="md"
    >
      <div className="bg-gradient-to-br from-kawaii-cream via-pink-25 to-kawaii-lavender rounded-xl p-4">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <AnimalIcon name="bear" size="sm" className="text-pink-500" />
            <label className="block text-sm font-bold text-pink-800">习惯名称</label>
          </div>
          <Input
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            error={formErrors.name}
            placeholder="🌟 例如：每日阅读30分钟"
            required
            className="border-2 border-pink-200 rounded-xl focus:border-pink-400 bg-white/70"
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <AnimalIcon name="rabbit" size="sm" className="text-pink-500" />
            <label className="block text-sm font-bold text-pink-800">
              习惯描述（可选）
            </label>
          </div>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="📝 描述这个可爱习惯的具体内容..."
            className="w-full px-4 py-3 border-2 border-pink-200 rounded-xl shadow-sm placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 resize-none bg-white/70 backdrop-blur-sm"
            rows={3}
          />
          {formErrors.description && (
            <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
              <AnimalIcon name="fox" size="sm" className="text-red-500" />
              <span>{formErrors.description}</span>
            </p>
          )}
        </div>
        
        {/* 动物选择 */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <AnimalIcon name={formData.animal || 'cat'} size="md" className="text-pink-500" />
            <label className="block text-sm font-bold text-pink-800">
              选择你的小伙伴
            </label>
          </div>
          <AnimalSelector
            selectedAnimal={formData.animal || 'cat'}
            onSelect={(animal) => handleInputChange('animal', animal)}
            className="bg-white/50 backdrop-blur-sm p-4 rounded-xl border border-pink-200"
          />
        </div>

        {/* 颜色选择 */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <AnimalIcon name="pig" size="sm" className="text-pink-500" />
            <label className="block text-sm font-bold text-pink-800">
              选择主题颜色
            </label>
          </div>
          <div className="flex flex-wrap gap-3 bg-white/50 backdrop-blur-sm p-4 rounded-xl border border-pink-200">
            {predefinedColors.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => handleInputChange('color', color)}
                className={`w-10 h-10 rounded-full border-3 transition-all transform hover:scale-110 active:scale-95 shadow-md ${
                  formData.color === color 
                    ? 'border-pink-500 ring-4 ring-pink-200 scale-110' 
                    : 'border-white hover:border-pink-300'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              >
                {formData.color === color && (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">✓</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-gradient-to-r from-red-50 to-pink-50 p-4 border border-red-200">
            <div className="flex items-center space-x-2">
              <AnimalIcon name="fox" size="sm" className="text-red-500" />
              <div className="text-sm text-red-800 font-medium">{error}</div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-6 border-t-2 border-pink-200">
          <div className="flex items-center space-x-2">
            <AnimalIcon name="chick" size="sm" className="text-pink-400" />
            <span className="text-sm text-pink-700 font-medium">加油，你可以的！</span>
          </div>
          <div className="flex space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isLoading}
              className="bg-white/70 backdrop-blur-sm border-pink-200 text-pink-700 hover:bg-pink-50"
            >
              <span className="flex items-center space-x-1">
                <AnimalIcon name="rabbit" size="sm" />
                <span>取消</span>
              </span>
            </Button>
            <Button
              type="submit"
              loading={isLoading}
              disabled={isLoading}
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700"
            >
              <span className="flex items-center space-x-2">
                <AnimalIcon name={formData.animal || 'cat'} size="sm" className="text-white" />
                <span>创建习惯</span>
                <span>✨</span>
              </span>
            </Button>
          </div>
        </div>
      </form>
      </div>
    </Modal>
  );
};

export default CreateHabitModal;