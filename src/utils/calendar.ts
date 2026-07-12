import { strings } from '@/i18n/ptBR';
import type { CalendarDate, MonthOption } from '@/types/schedule';

export const ROUTE_SCHEDULE_START = { year: 2026, monthIndex: 5 } as const;

const toMonthKey = (year: number, monthIndex: number) =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

export const toDateKey = (year: number, monthIndex: number, day: number) =>
  `${toMonthKey(year, monthIndex)}-${String(day).padStart(2, '0')}`;

export const getMonthOptions = (currentDate = new Date()): MonthOption[] => {
  const currentYear = currentDate.getFullYear();
  const currentMonthIndex = currentDate.getMonth();
  const options: MonthOption[] = [];

  let year: number = ROUTE_SCHEDULE_START.year;
  let monthIndex: number = ROUTE_SCHEDULE_START.monthIndex;

  while (year < currentYear || (year === currentYear && monthIndex <= currentMonthIndex)) {
    options.push({
      key: toMonthKey(year, monthIndex),
      year,
      monthIndex,
      label: `${strings.months[monthIndex]} ${year}`,
    });

    monthIndex += 1;
    if (monthIndex === 12) {
      monthIndex = 0;
      year += 1;
    }
  }

  if (options.length === 0) {
    options.push({
      key: toMonthKey(year, monthIndex),
      year,
      monthIndex,
      label: `${strings.months[monthIndex]} ${year}`,
    });
  }

  return options;
};

export const getDatesByWeekday = (month: MonthOption): Record<number, CalendarDate[]> => {
  const datesByWeekday: Record<number, CalendarDate[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };
  const totalDays = new Date(month.year, month.monthIndex + 1, 0).getDate();

  for (let day = 1; day <= totalDays; day += 1) {
    const weekdayIndex = new Date(month.year, month.monthIndex, day).getDay();
    datesByWeekday[weekdayIndex]?.push({
      key: toDateKey(month.year, month.monthIndex, day),
      year: month.year,
      monthIndex: month.monthIndex,
      day,
      weekdayIndex,
    });
  }

  return datesByWeekday;
};
