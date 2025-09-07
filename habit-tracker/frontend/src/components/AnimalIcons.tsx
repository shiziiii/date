import React from 'react';

export interface AnimalIconProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  checked?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const animalIcons = {
  cat: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="55" r="35" className="fill-current opacity-90"/>
      <path d="M25 25 L35 45 L15 45 Z" className="fill-current opacity-80"/>
      <path d="M75 25 L85 45 L65 45 Z" className="fill-current opacity-80"/>
      <circle cx="40" cy="45" r="3" className="fill-gray-800"/>
      <circle cx="60" cy="45" r="3" className="fill-gray-800"/>
      <ellipse cx="50" cy="55" rx="2" ry="3" className="fill-gray-800"/>
      <path d="M50 58 Q45 65 40 62 Q50 68 60 62 Q55 65 50 58 Z" className="fill-gray-800" strokeWidth="1"/>
    </svg>
  ),
  dog: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="60" rx="30" ry="25" className="fill-current opacity-90"/>
      <ellipse cx="35" cy="40" rx="15" ry="20" className="fill-current opacity-85"/>
      <ellipse cx="65" cy="40" rx="15" ry="20" className="fill-current opacity-85"/>
      <circle cx="42" cy="55" r="2.5" className="fill-gray-800"/>
      <circle cx="58" cy="55" r="2.5" className="fill-gray-800"/>
      <ellipse cx="50" cy="65" rx="3" ry="2" className="fill-gray-800"/>
      <path d="M50 67 Q45 72 42 70 Q50 76 58 70 Q55 72 50 67 Z" className="fill-current opacity-70"/>
    </svg>
  ),
  rabbit: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="65" rx="25" ry="20" className="fill-current opacity-90"/>
      <ellipse cx="40" cy="30" rx="8" ry="25" className="fill-current opacity-85"/>
      <ellipse cx="60" cy="30" rx="8" ry="25" className="fill-current opacity-85"/>
      <ellipse cx="40" cy="35" rx="4" ry="15" className="fill-current opacity-60"/>
      <ellipse cx="60" cy="35" rx="4" ry="15" className="fill-current opacity-60"/>
      <circle cx="43" cy="60" r="2" className="fill-gray-800"/>
      <circle cx="57" cy="60" r="2" className="fill-gray-800"/>
      <circle cx="50" cy="68" r="2" className="fill-current opacity-70"/>
    </svg>
  ),
  bear: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="55" r="30" className="fill-current opacity-90"/>
      <circle cx="35" cy="35" r="12" className="fill-current opacity-85"/>
      <circle cx="65" cy="35" r="12" className="fill-current opacity-85"/>
      <circle cx="35" cy="35" r="6" className="fill-current opacity-70"/>
      <circle cx="65" cy="35" r="6" className="fill-current opacity-70"/>
      <circle cx="43" cy="50" r="2" className="fill-gray-800"/>
      <circle cx="57" cy="50" r="2" className="fill-gray-800"/>
      <ellipse cx="50" cy="60" rx="3" ry="2" className="fill-gray-800"/>
      <path d="M50 62 Q47 67 45 65 Q50 70 55 65 Q53 67 50 62 Z" className="fill-gray-800"/>
    </svg>
  ),
  panda: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="55" r="30" className="fill-current opacity-95"/>
      <circle cx="35" cy="35" r="12" className="fill-gray-800"/>
      <circle cx="65" cy="35" r="12" className="fill-gray-800"/>
      <ellipse cx="35" cy="45" rx="8" ry="12" className="fill-gray-800"/>
      <ellipse cx="65" cy="45" rx="8" ry="12" className="fill-gray-800"/>
      <circle cx="43" cy="50" r="2" className="fill-gray-800"/>
      <circle cx="57" cy="50" r="2" className="fill-gray-800"/>
      <ellipse cx="50" cy="60" rx="2" ry="3" className="fill-gray-800"/>
      <path d="M50 63 Q47 67 46 65 Q50 69 54 65 Q53 67 50 63 Z" className="fill-gray-800"/>
    </svg>
  ),
  fox: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="65" rx="25" ry="20" className="fill-current opacity-90"/>
      <path d="M30 45 L45 65 L20 60 Z" className="fill-current opacity-85"/>
      <path d="M70 45 L55 65 L80 60 Z" className="fill-current opacity-85"/>
      <path d="M35 50 L40 60 L25 58 Z" className="fill-current opacity-50"/>
      <path d="M65 50 L60 60 L75 58 Z" className="fill-current opacity-50"/>
      <circle cx="42" cy="60" r="2" className="fill-gray-800"/>
      <circle cx="58" cy="60" r="2" className="fill-gray-800"/>
      <path d="M50 67 L48 70 L52 70 Z" className="fill-gray-800"/>
    </svg>
  ),
  pig: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="55" rx="30" ry="25" className="fill-current opacity-90"/>
      <ellipse cx="40" cy="40" rx="6" ry="8" className="fill-current opacity-80"/>
      <ellipse cx="60" cy="40" rx="6" ry="8" className="fill-current opacity-80"/>
      <circle cx="42" cy="50" r="2" className="fill-gray-800"/>
      <circle cx="58" cy="50" r="2" className="fill-gray-800"/>
      <ellipse cx="50" cy="60" rx="5" ry="3" className="fill-current opacity-70"/>
      <circle cx="47" cy="60" r="1" className="fill-current opacity-60"/>
      <circle cx="53" cy="60" r="1" className="fill-current opacity-60"/>
    </svg>
  ),
  chick: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="60" rx="25" ry="20" className="fill-current opacity-90"/>
      <circle cx="50" cy="45" r="18" className="fill-current opacity-85"/>
      <circle cx="45" cy="42" r="2" className="fill-gray-800"/>
      <circle cx="55" cy="42" r="2" className="fill-gray-800"/>
      <path d="M50 48 L45 52 L55 52 Z" className="fill-current opacity-70"/>
      <ellipse cx="35" cy="38" rx="4" ry="6" className="fill-current opacity-75"/>
      <ellipse cx="65" cy="38" rx="4" ry="6" className="fill-current opacity-75"/>
    </svg>
  ),
  penguin: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="65" rx="22" ry="28" className="fill-gray-800"/>
      <ellipse cx="50" cy="65" rx="16" ry="22" className="fill-current opacity-95"/>
      <circle cx="50" cy="45" r="16" className="fill-gray-800"/>
      <circle cx="50" cy="45" r="12" className="fill-current opacity-95"/>
      <circle cx="46" cy="42" r="2" className="fill-gray-800"/>
      <circle cx="54" cy="42" r="2" className="fill-gray-800"/>
      <path d="M50 48 L47 52 L53 52 Z" className="fill-orange-500"/>
      <ellipse cx="35" cy="60" rx="6" ry="12" className="fill-gray-800"/>
      <ellipse cx="65" cy="60" rx="6" ry="12" className="fill-gray-800"/>
    </svg>
  ),
  monkey: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="55" r="25" className="fill-current opacity-90"/>
      <circle cx="35" cy="40" r="15" className="fill-current opacity-85"/>
      <circle cx="65" cy="40" r="15" className="fill-current opacity-85"/>
      <circle cx="35" cy="40" r="8" className="fill-current opacity-70"/>
      <circle cx="65" cy="40" r="8" className="fill-current opacity-70"/>
      <circle cx="43" cy="50" r="2" className="fill-gray-800"/>
      <circle cx="57" cy="50" r="2" className="fill-gray-800"/>
      <ellipse cx="50" cy="58" rx="4" ry="3" className="fill-current opacity-70"/>
      <path d="M50 61 Q47 65 45 63 Q50 68 55 63 Q53 65 50 61 Z" className="fill-gray-800"/>
    </svg>
  ),
  giraffe: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="70" rx="20" ry="15" className="fill-current opacity-90"/>
      <ellipse cx="50" cy="45" rx="12" ry="25" className="fill-current opacity-85"/>
      <ellipse cx="50" cy="35" rx="10" ry="8" className="fill-current opacity-90"/>
      <circle cx="46" cy="32" r="1.5" className="fill-gray-800"/>
      <circle cx="54" cy="32" r="1.5" className="fill-gray-800"/>
      <ellipse cx="50" cy="36" rx="2" ry="1" className="fill-gray-800"/>
      <path d="M45 25 L47 35" stroke="currentColor" strokeWidth="3" className="opacity-80"/>
      <path d="M55 25 L53 35" stroke="currentColor" strokeWidth="3" className="opacity-80"/>
      <circle cx="45" cy="23" r="3" className="fill-current opacity-75"/>
      <circle cx="55" cy="23" r="3" className="fill-current opacity-75"/>
    </svg>
  ),
  elephant: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="55" cy="60" rx="25" ry="20" className="fill-current opacity-90"/>
      <circle cx="55" cy="45" r="18" className="fill-current opacity-85"/>
      <circle cx="50" cy="42" r="2" className="fill-gray-800"/>
      <circle cx="60" cy="42" r="2" className="fill-gray-800"/>
      <path d="M35 50 Q30 60 32 70 Q40 68 45 65" className="fill-current opacity-80"/>
      <ellipse cx="45" cy="35" rx="8" ry="12" className="fill-current opacity-75"/>
      <ellipse cx="65" cy="35" rx="8" ry="12" className="fill-current opacity-75"/>
      <path d="M32 70 Q28 72 30 75 Q35 73 32 70" className="fill-current opacity-70"/>
    </svg>
  ),
  lion: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="55" r="30" className="fill-current opacity-60"/>
      <circle cx="50" cy="55" r="20" className="fill-current opacity-90"/>
      <circle cx="43" cy="50" r="2" className="fill-gray-800"/>
      <circle cx="57" cy="50" r="2" className="fill-gray-800"/>
      <path d="M50 57 L48 60 L52 60 Z" className="fill-gray-800"/>
      <path d="M50 60 Q47 65 45 63 Q50 68 55 63 Q53 65 50 60 Z" className="fill-gray-800"/>
      <circle cx="30" cy="35" r="8" className="fill-current opacity-50"/>
      <circle cx="70" cy="35" r="8" className="fill-current opacity-50"/>
      <circle cx="35" cy="75" r="6" className="fill-current opacity-50"/>
      <circle cx="65" cy="75" r="6" className="fill-current opacity-50"/>
    </svg>
  ),
  koala: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <circle cx="50" cy="60" r="25" className="fill-current opacity-90"/>
      <circle cx="35" cy="35" r="15" className="fill-current opacity-85"/>
      <circle cx="65" cy="35" r="15" className="fill-current opacity-85"/>
      <circle cx="35" cy="40" r="8" className="fill-current opacity-60"/>
      <circle cx="65" cy="40" r="8" className="fill-current opacity-60"/>
      <circle cx="43" cy="55" r="2" className="fill-gray-800"/>
      <circle cx="57" cy="55" r="2" className="fill-gray-800"/>
      <ellipse cx="50" cy="65" rx="4" ry="3" className="fill-gray-800"/>
      <path d="M50 68 Q47 72 46 70 Q50 74 54 70 Q53 72 50 68 Z" className="fill-gray-800"/>
    </svg>
  ),
  owl: (
    <svg viewBox="0 0 100 100" fill="currentColor">
      <ellipse cx="50" cy="60" rx="28" ry="25" className="fill-current opacity-90"/>
      <circle cx="42" cy="50" r="8" className="fill-current opacity-70"/>
      <circle cx="58" cy="50" r="8" className="fill-current opacity-70"/>
      <circle cx="42" cy="50" r="5" className="fill-gray-800"/>
      <circle cx="58" cy="50" r="5" className="fill-gray-800"/>
      <circle cx="42" cy="48" r="2" className="fill-white"/>
      <circle cx="58" cy="48" r="2" className="fill-white"/>
      <path d="M50 60 L46 65 L50 62 L54 65 Z" className="fill-current opacity-80"/>
      <path d="M30 35 L40 45 L35 50 Z" className="fill-current opacity-75"/>
      <path d="M70 35 L60 45 L65 50 Z" className="fill-current opacity-75"/>
    </svg>
  )
};

const AnimalIcon: React.FC<AnimalIconProps> = ({ 
  name, 
  size = 'md', 
  checked = false,
  className = '',
  style = {}
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4 sm:w-5 sm:h-5',
    md: 'w-6 h-6 sm:w-7 sm:h-7', 
    lg: 'w-8 h-8 sm:w-9 sm:h-9',
    xl: 'w-12 h-12 sm:w-14 sm:h-14'
  };

  // 动物摆动动画类名
  const animalAnimations = {
    cat: 'hover:animate-bounce',
    dog: 'hover:animate-pulse',
    rabbit: 'hover:animate-bounce', 
    bear: 'hover:animate-pulse',
    panda: 'hover:animate-bounce',
    fox: 'hover:animate-pulse',
    pig: 'hover:animate-bounce',
    chick: 'hover:animate-bounce',
    penguin: 'hover:animate-bounce',
    monkey: 'hover:animate-pulse',
    giraffe: 'hover:animate-pulse',
    elephant: 'hover:animate-pulse',
    lion: 'hover:animate-pulse',
    koala: 'hover:animate-bounce',
    owl: 'hover:animate-pulse'
  };

  const animalAnimation = animalAnimations[name as keyof typeof animalAnimations] || 'hover:animate-pulse';

  const icon = animalIcons[name as keyof typeof animalIcons];
  
  if (!icon) {
    return (
      <div className={`${sizeClasses[size]} bg-gray-200 rounded-full ${className}`} />
    );
  }

  // 合并样式对象 - 修复样式覆盖bug
  const baseStyle = {
    color: checked ? '#ffffff' : '#9ca3af', // 默认白色或灰色
    filter: checked ? 'drop-shadow(0 0 8px rgba(255,255,255,0.5))' : 'grayscale(100%)'
  };
  
  const iconStyle = {
    ...baseStyle,
    ...style, // 外部样式优先，可以覆盖默认样式
    // 如果外部没有提供color但有其他样式，确保color不会被覆盖
    color: style?.color || baseStyle.color,
    // 如果外部没有提供filter但有其他样式，确保filter不会被意外清空
    filter: style?.filter || baseStyle.filter
  };

  return (
    <div 
      className={`${sizeClasses[size]} transition-all duration-300 transform ${
        checked 
          ? 'scale-110 drop-shadow-lg hover:scale-125' 
          : 'hover:scale-110 opacity-70 hover:opacity-100'
      } ${animalAnimation} cursor-pointer group ${className}`}
      style={iconStyle}
    >
      {icon}
      {/* 可爱的点缀效果 */}
      {checked && (
        <div className="absolute -top-1 -right-1 w-2 h-2">
          <div className="w-full h-full bg-yellow-400 rounded-full animate-ping opacity-75"></div>
          <div className="absolute inset-0 w-full h-full bg-yellow-300 rounded-full animate-pulse"></div>
        </div>
      )}
      {/* Hover时的爱心效果 */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div className="absolute -top-1 -right-1 text-pink-400 text-xs animate-bounce delay-100">💕</div>
        {checked && (
          <div className="absolute -bottom-1 -left-1 text-yellow-400 text-xs animate-bounce delay-200">✨</div>
        )}
      </div>
    </div>
  );
};

export const getRandomAnimal = (): string => {
  const animals = Object.keys(animalIcons);
  return animals[Math.floor(Math.random() * animals.length)];
};

// 基于ID的确定性动物分配函数
export const getAnimalByHabitId = (habitId: number): string => {
  const animals = Object.keys(animalIcons);
  // 使用习惯ID作为种子，确保同一个习惯始终分配到同一个动物
  const index = habitId % animals.length;
  return animals[index];
};

export const animalNames = Object.keys(animalIcons);

export default AnimalIcon;

export const AnimalSelector: React.FC<{
  selectedAnimal: string;
  onSelect: (animal: string) => void;
  className?: string;
}> = ({ selectedAnimal, onSelect, className = '' }) => {
  return (
    <div className={`grid grid-cols-4 gap-3 ${className}`}>
      {animalNames.map(animal => (
        <button
          key={animal}
          type="button"
          onClick={() => onSelect(animal)}
          className={`p-3 rounded-lg border-2 transition-all hover:scale-105 ${
            selectedAnimal === animal 
              ? 'border-pink-400 bg-pink-50 shadow-md' 
              : 'border-gray-200 hover:border-pink-200'
          }`}
          title={animal}
        >
          <AnimalIcon name={animal} size="lg" />
        </button>
      ))}
    </div>
  );
};