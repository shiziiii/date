import { format, parseISO, isToday, isYesterday, differenceInDays, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addDays, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

// 格式化日期为 YYYY-MM-DD
export const formatDate = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

// 格式化日期为中文显示
export const formatDateChinese = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'MM月dd日', { locale: zhCN });
};

// 格式化日期为详细中文显示
export const formatDateTimeChineseFull = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'yyyy年MM月dd日 HH:mm', { locale: zhCN });
};

// 获取相对时间描述
export const getRelativeTimeText = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  
  if (isToday(dateObj)) {
    return '今天';
  }
  
  if (isYesterday(dateObj)) {
    return '昨天';
  }
  
  const daysDiff = differenceInDays(new Date(), dateObj);
  
  if (daysDiff > 0 && daysDiff <= 7) {
    return `${daysDiff}天前`;
  }
  
  if (daysDiff < 0 && daysDiff >= -7) {
    return `${Math.abs(daysDiff)}天后`;
  }
  
  return formatDateChinese(dateObj);
};

// 获取月份的所有日期
export const getMonthDates = (year: number, month: number): Date[] => {
  const start = startOfMonth(new Date(year, month - 1));
  const end = endOfMonth(new Date(year, month - 1));
  return eachDayOfInterval({ start, end });
};

// 获取日历网格数据（包含前后月份的日期）
export const getCalendarDates = (year: number, month: number): Date[] => {
  const firstDayOfMonth = startOfMonth(new Date(year, month - 1));
  // const lastDayOfMonth = endOfMonth(new Date(year, month - 1));
  
  // 获取月份第一天是星期几 (0=Sunday, 1=Monday, ...)
  const startDay = getDay(firstDayOfMonth);
  
  // 计算需要显示的开始日期（前一个月的部分日期）
  const calendarStart = subDays(firstDayOfMonth, startDay);
  
  // 生成42天的日期（6周 x 7天）
  const calendarDates: Date[] = [];
  for (let i = 0; i < 42; i++) {
    calendarDates.push(addDays(calendarStart, i));
  }
  
  return calendarDates;
};

// 判断日期是否在当前月份
export const isDateInMonth = (date: Date, year: number, month: number): boolean => {
  return date.getFullYear() === year && date.getMonth() === month - 1;
};

// 获取今天的日期字符串
export const getTodayString = (): string => {
  return formatDate(new Date());
};

// 获取昨天的日期字符串
export const getYesterdayString = (): string => {
  return formatDate(subDays(new Date(), 1));
};

// 获取本周开始和结束日期
export const getCurrentWeekRange = (): { start: string; end: string } => {
  const today = new Date();
  const startOfWeek = subDays(today, getDay(today));
  const endOfWeek = addDays(startOfWeek, 6);
  
  return {
    start: formatDate(startOfWeek),
    end: formatDate(endOfWeek)
  };
};

// 获取本月开始和结束日期
export const getCurrentMonthRange = (): { start: string; end: string } => {
  const today = new Date();
  const start = startOfMonth(today);
  const end = endOfMonth(today);
  
  return {
    start: formatDate(start),
    end: formatDate(end)
  };
};

// 解析日期字符串
export const parseDate = (dateString: string): Date => {
  return parseISO(dateString);
};

// 计算连续天数
export const calculateStreak = (dates: string[]): number => {
  if (dates.length === 0) return 0;
  
  const sortedDates = dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  const today = getTodayString();
  const yesterday = getYesterdayString();
  
  // 如果最近的打卡不是今天或昨天，则连续天数为0
  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
    return 0;
  }
  
  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const currentDate = parseISO(sortedDates[i]);
    const previousDate = parseISO(sortedDates[i - 1]);
    const dayDiff = differenceInDays(previousDate, currentDate);
    
    if (dayDiff === 1) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
};

// 获取星期几的中文名称
export const getWeekdayName = (date: Date): string => {
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  return weekdays[getDay(date)];
};

// 月份名称
export const getMonthName = (month: number): string => {
  const months = [
    '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月'
  ];
  return months[month - 1];
};