import { parseChineseDueDate } from './chinese-due-parser.util';

const dateAtNine = (year: number, month: number, day: number): number =>
  new Date(year, month, day, 9, 0, 0, 0).getTime();
const dateAt = (
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes = 0,
): number => new Date(year, month, day, hours, minutes, 0, 0).getTime();

describe('parseChineseDueDate', () => {
  const now = new Date(2026, 4, 3, 10, 0, 0, 0);

  it('parses relative Chinese due dates', () => {
    expect(parseChineseDueDate('@今天', now)?.dueWithTime).toBe(dateAtNine(2026, 4, 3));
    expect(parseChineseDueDate('@明天', now)?.dueWithTime).toBe(dateAtNine(2026, 4, 4));
    expect(parseChineseDueDate('@后天', now)?.dueWithTime).toBe(dateAtNine(2026, 4, 5));
  });

  it('parses this-week Chinese weekdays', () => {
    expect(parseChineseDueDate('@本周五', now)?.dueWithTime).toBe(dateAtNine(2026, 4, 8));
    expect(parseChineseDueDate('@这周日', now)?.dueWithTime).toBe(dateAtNine(2026, 4, 3));
  });

  it('parses next-week Chinese weekdays', () => {
    expect(parseChineseDueDate('@下周五', now)?.dueWithTime).toBe(
      dateAtNine(2026, 4, 15),
    );
  });

  it('treats bare weekday as the next occurrence', () => {
    expect(parseChineseDueDate('@周日', now)?.dueWithTime).toBe(dateAtNine(2026, 4, 10));
    expect(parseChineseDueDate('@星期一', now)?.dueWithTime).toBe(dateAtNine(2026, 4, 4));
  });

  it('does not parse vague Chinese date ranges', () => {
    expect(parseChineseDueDate('@下周', now)).toBeNull();
    expect(parseChineseDueDate('@稍后', now)).toBeNull();
  });

  it('parses Chinese hour syntax as planned time', () => {
    const result = parseChineseDueDate('@明天 5点', now);

    expect(result?.dueWithTime).toBe(dateAt(2026, 4, 4, 5));
    expect(result?.hasPlannedTime).toBeTrue();
  });

  it('parses Chinese afternoon hour syntax as planned time', () => {
    const result = parseChineseDueDate('@下周五 下午5点', now);

    expect(result?.dueWithTime).toBe(dateAt(2026, 4, 15, 17));
    expect(result?.hasPlannedTime).toBeTrue();
  });

  it('parses numeric Chinese due time syntax as planned time', () => {
    const result = parseChineseDueDate('@明天 17:30', now);

    expect(result?.dueWithTime).toBe(dateAt(2026, 4, 4, 17, 30));
    expect(result?.hasPlannedTime).toBeTrue();
  });
});
