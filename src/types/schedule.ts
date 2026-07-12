export type RouteType = 'external' | 'internal';
export type AnimalType = 'dogs' | 'cats';

export type MonthOption = {
  key: string;
  year: number;
  monthIndex: number;
  label: string;
};

export type CalendarDate = {
  key: string;
  year: number;
  monthIndex: number;
  day: number;
  weekdayIndex: number;
};

export type ScheduleEntry = {
  dateKey: string;
  volunteerName: string;
  note: string;
};

export type ScheduleEntries = Record<string, ScheduleEntry>;
