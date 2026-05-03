export interface ChineseDueParseResult {
  dueWithTime: number;
  hasPlannedTime: boolean;
  matchText: string;
}

const WEEKDAY_BY_TEXT: Record<string, number> = {
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  日: 0,
  天: 0,
};

export const parseChineseDueDate = (
  dueText: string,
  now: Date,
): ChineseDueParseResult | null => {
  const text = dueText.replace(/^@/, '').trim();
  const date = new Date(now);
  const parsedTime = _parseTime(text);
  date.setHours(parsedTime?.hours ?? 9, parsedTime?.minutes ?? 0, 0, 0);

  const dayOffset = _getRelativeDayOffset(text);
  if (dayOffset !== null) {
    date.setDate(date.getDate() + dayOffset);
    return {
      dueWithTime: date.getTime(),
      hasPlannedTime: !!parsedTime,
      matchText: text,
    };
  }

  const weekdayOffset = _getWeekdayOffset(text, now);
  if (weekdayOffset !== null) {
    date.setDate(date.getDate() + weekdayOffset);
    return {
      dueWithTime: date.getTime(),
      hasPlannedTime: !!parsedTime,
      matchText: text,
    };
  }

  return null;
};

const _getRelativeDayOffset = (text: string): number | null => {
  if (/^今天/.test(text)) return 0;
  if (/^明天/.test(text)) return 1;
  if (/^后天/.test(text)) return 2;
  return null;
};

const _getWeekdayOffset = (text: string, now: Date): number | null => {
  const match = text.match(/^(下周|本周|这周|周|星期)([一二三四五六日天])/);
  if (!match) return null;

  const [, prefix, weekdayText] = match;
  const targetWeekday = WEEKDAY_BY_TEXT[weekdayText];
  const currentWeekday = now.getDay();

  if (prefix === '下周') {
    return ((targetWeekday - currentWeekday + 7) % 7) + 7;
  }

  const offset = (targetWeekday - currentWeekday + 7) % 7;
  return offset === 0 && (prefix === '周' || prefix === '星期') ? 7 : offset;
};

const _parseTime = (text: string): { hours: number; minutes: number } | null => {
  const numericTime = text.match(/(?:^|\s)([01]?\d|2[0-3])[:：]([0-5]\d)(?=\s|$)/);
  if (numericTime) {
    return {
      hours: Number(numericTime[1]),
      minutes: Number(numericTime[2]),
    };
  }

  const chineseTime = text.match(
    /(?:^|\s)(上午|早上|中午|下午|晚上)?([1-9]|1[0-2]|2[0-3])点(?:(\d{1,2})分?)?(?=\s|$)/,
  );
  if (!chineseTime) {
    return null;
  }

  const [, period, rawHour, rawMinutes] = chineseTime;
  let hours = Number(rawHour);
  const minutes = rawMinutes ? Number(rawMinutes) : 0;

  if ((period === '下午' || period === '晚上') && hours < 12) {
    hours += 12;
  } else if (period === '中午' && hours < 11) {
    hours += 12;
  }

  return {
    hours,
    minutes,
  };
};
