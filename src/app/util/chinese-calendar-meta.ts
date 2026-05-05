import { getChineseHolidayDay } from './chinese-holiday-data';

const LUNAR_FORMATTER = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
  month: 'long',
  day: 'numeric',
});

const LUNAR_DAYS = [
  '',
  '初一',
  '初二',
  '初三',
  '初四',
  '初五',
  '初六',
  '初七',
  '初八',
  '初九',
  '初十',
  '十一',
  '十二',
  '十三',
  '十四',
  '十五',
  '十六',
  '十七',
  '十八',
  '十九',
  '二十',
  '廿一',
  '廿二',
  '廿三',
  '廿四',
  '廿五',
  '廿六',
  '廿七',
  '廿八',
  '廿九',
  '三十',
];

const SOLAR_FESTIVALS = new Map<string, string>([
  ['01-01', '元旦'],
  ['02-14', '情人节'],
  ['03-08', '妇女节'],
  ['05-01', '劳动节'],
  ['06-01', '儿童节'],
  ['10-01', '国庆节'],
  ['12-25', '圣诞节'],
]);

const LUNAR_FESTIVALS = new Map<string, string>([
  ['正月-1', '春节'],
  ['正月-15', '元宵'],
  ['五月-5', '端午'],
  ['七月-7', '七夕'],
  ['八月-15', '中秋'],
  ['九月-9', '重阳'],
  ['腊月-8', '腊八'],
]);

const HOLIDAY_FESTIVALS = new Set([
  '元旦',
  '春节',
  '清明',
  '清明节',
  '劳动节',
  '端午',
  '中秋',
  '国庆节',
]);

export interface ChineseCalendarMeta {
  text: string;
  isFestival: boolean;
  isHoliday: boolean;
  isWorkday: boolean;
}

export const getChineseCalendarMeta = (date: Date): ChineseCalendarMeta => {
  const dateKey = _getDateKey(date);
  const holidayDay = getChineseHolidayDay(dateKey);
  const lunarInfo = _getLunarInfo(date);
  const festival = _getFestival(date, lunarInfo);
  const isHoliday =
    holidayDay?.type === 'holiday' ||
    (festival ? HOLIDAY_FESTIVALS.has(festival) : false);
  const isWorkday = holidayDay?.type === 'workday';

  if (festival) {
    return {
      text: festival,
      isFestival: true,
      isHoliday,
      isWorkday,
    };
  }

  return {
    text: lunarInfo.day === 1 ? lunarInfo.month : LUNAR_DAYS[lunarInfo.day] || '',
    isFestival: false,
    isHoliday,
    isWorkday,
  };
};

export const enhanceChineseCalendarCells = (
  root: ParentNode,
  activeDate?: Date,
): void => {
  _stripYearSuffix(root);

  const view = root.querySelector('mat-month-view');
  if (!view) {
    return;
  }

  const monthDate = activeDate || _parseCalendarPeriod(root) || new Date();
  const cells = Array.from(
    root.querySelectorAll<HTMLElement>('mat-month-view .mat-calendar-body-cell'),
  );

  cells.forEach((cell) => {
    const content = cell.querySelector<HTMLElement>('.mat-calendar-body-cell-content');
    if (!content) {
      return;
    }

    content
      .querySelectorAll(
        '.calendar-cell-meta, .calendar-cell-holiday-badge, .calendar-cell-workday-badge',
      )
      .forEach((el) => el.remove());
    content.classList.remove('is-festival', 'is-holiday', 'is-workday');
    const dayText = Array.from(content.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent || '')
      .join('')
      .trim();
    const day = Number(dayText.replace(/\D/g, ''));
    if (!day) {
      return;
    }
    Array.from(content.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .forEach((node) => {
        node.textContent = String(day);
      });

    const cellDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
    const meta = getChineseCalendarMeta(cellDate);
    content.classList.toggle('is-festival', meta.isFestival);
    content.classList.toggle('is-holiday', meta.isHoliday);
    content.classList.toggle('is-workday', meta.isWorkday);
    const metaEl = document.createElement('span');
    metaEl.className = [
      'calendar-cell-meta',
      meta.isFestival ? 'is-festival' : '',
      meta.isHoliday ? 'is-holiday' : '',
    ]
      .filter(Boolean)
      .join(' ');
    metaEl.textContent = meta.text;
    content.append(metaEl);
    if (meta.isHoliday) {
      const badgeEl = document.createElement('span');
      badgeEl.className = 'calendar-cell-holiday-badge';
      badgeEl.textContent = '休';
      content.append(badgeEl);
    }
    if (meta.isWorkday) {
      const badgeEl = document.createElement('span');
      badgeEl.className = 'calendar-cell-workday-badge';
      badgeEl.textContent = '班';
      content.append(badgeEl);
    }
  });
};

const _getDateKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

const _stripYearSuffix = (root: ParentNode): void => {
  const periodButton = root.querySelector<HTMLElement>('.mat-calendar-period-button');
  if (root.querySelector('mat-multi-year-view') && periodButton?.textContent) {
    _replaceTextNodes(periodButton, _formatYearRangeText);
  }

  Array.from(
    root.querySelectorAll<HTMLElement>(
      'mat-multi-year-view .mat-calendar-body-cell-content',
    ),
  ).forEach((content) => {
    Array.from(content.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .forEach((node) => {
        node.textContent = (node.textContent || '').replace(/\s*年\s*/g, '');
      });
  });
};

const _replaceTextNodes = (root: Node, replaceText: (text: string) => string): void => {
  root.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent = replaceText(node.textContent || '');
      return;
    }
    _replaceTextNodes(node, replaceText);
  });
};

const _getLunarInfo = (date: Date): { month: string; day: number } => {
  const parts = LUNAR_FORMATTER.formatToParts(date);
  const month = parts.find((part) => part.type === 'month')?.value || '';
  const dayRaw = parts.find((part) => part.type === 'day')?.value || '';
  return { month, day: Number(dayRaw.replace(/\D/g, '')) || 0 };
};

const _getFestival = (date: Date, lunarInfo: { month: string; day: number }): string => {
  const solarKey = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
  const solarFestival = SOLAR_FESTIVALS.get(solarKey);
  if (solarFestival) {
    return solarFestival;
  }
  if (date.getMonth() === 3 && date.getDate() === _getQingMingDay(date.getFullYear())) {
    return '清明节';
  }
  return LUNAR_FESTIVALS.get(`${lunarInfo.month}-${lunarInfo.day}`) || '';
};

const _formatYearRangeText = (text: string): string =>
  text.replace(/\s*年\s*/g, '').replace(/\s*–\s*/g, ' – ');

const _getQingMingDay = (year: number): number => {
  const shortYear = year % 100;
  const qingMingOffset = shortYear * 0.2422;
  return Math.floor(qingMingOffset + 4.81) - Math.floor(shortYear / 4);
};

const _parseCalendarPeriod = (root: ParentNode): Date | null => {
  const label =
    root.querySelector<HTMLElement>('.mat-calendar-period-button')?.textContent?.trim() ||
    '';
  const year = Number(label.match(/(20\d{2}|19\d{2})/)?.[1]);
  const monthMatch = label.match(/(1[0-2]|0?[1-9])\s*月/);
  const month = monthMatch ? Number(monthMatch[1]) : NaN;
  return year && month ? new Date(year, month - 1, 1) : null;
};
