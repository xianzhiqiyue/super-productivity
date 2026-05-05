import holidayCn2026 from '../../assets/holiday-cn/2026.json';

export type ChineseHolidayDayType = 'holiday' | 'workday';

export interface ChineseHolidayDay {
  type: ChineseHolidayDayType;
  name?: string;
}

interface HolidayCnDay {
  name: string;
  date: string;
  isOffDay: boolean;
}

interface HolidayCnYearData {
  year: number;
  papers: string[];
  days: HolidayCnDay[];
}

export type ChineseHolidayDataSource = ReadonlyMap<string, ChineseHolidayDay>;

export const CHINESE_HOLIDAY_SOURCE_URL = 'https://github.com/NateScarlet/holiday-cn';

export const CHINESE_HOLIDAY_YEAR_DATA: HolidayCnYearData[] = [
  holidayCn2026 as HolidayCnYearData,
];

export const CHINESE_HOLIDAY_DATA: ChineseHolidayDataSource = new Map(
  CHINESE_HOLIDAY_YEAR_DATA.flatMap((yearData) =>
    yearData.days.map((day) => [
      day.date,
      {
        type: day.isOffDay ? 'holiday' : 'workday',
        name: day.name,
      } satisfies ChineseHolidayDay,
    ]),
  ),
);

export const getChineseHolidayDay = (dateKey: string): ChineseHolidayDay | null =>
  CHINESE_HOLIDAY_DATA.get(dateKey) || null;
