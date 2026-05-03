import { dateStrToUtcDate } from '../../../util/date-str-to-utc-date';
import { SVEType } from '../schedule.const';
import { ScheduleDay, SVE } from '../schedule.model';
import {
  ScheduleProjectionCalendarItem,
  ScheduleProjectionDay,
  ScheduleProjectionItem,
  ScheduleProjectionRepeatItem,
  ScheduleProjectionTaskItem,
} from './schedule-projection.model';

export const scheduleProjectionToScheduleDays = (
  projectionDays: ScheduleProjectionDay[],
  todayStr: string,
): ScheduleDay[] =>
  projectionDays.map((day) => ({
    dayDate: day.dayDate,
    entries: [
      ...day.timed.map((item) => scheduleProjectionItemToSVE(item, day.dayDate)),
      ...day.floating.map((item) => scheduleProjectionItemToSVE(item, day.dayDate)),
      ...day.allDay.map((item) => scheduleProjectionItemToSVE(item, day.dayDate)),
    ].sort((a, b) => a.start - b.start),
    beyondBudgetTasks: [],
    isToday: day.dayDate === todayStr,
  }));

export const scheduleProjectionItemToSVE = (
  item: ScheduleProjectionItem,
  dayDate: string,
): SVE => {
  switch (item.kind) {
    case 'task':
      return _taskProjectionItemToSVE(item, dayDate);
    case 'repeatProjection':
      return _repeatProjectionItemToSVE(item, dayDate);
    case 'calendarEvent':
      return _calendarProjectionItemToSVE(item, dayDate);
    case 'deadline':
      throw new Error(
        'Deadline projection items do not have a current Schedule SVE type',
      );
  }
};

const _taskProjectionItemToSVE = (
  item: ScheduleProjectionTaskItem,
  dayDate: string,
): SVE => ({
  id: item.sourceId,
  start: item.start ?? _dayStart(dayDate),
  type: item.timeKind === 'timed' ? SVEType.ScheduledTask : SVEType.TaskPlannedForDay,
  data: item.source,
  duration: item.duration ?? 0,
  ...(item.timeKind === 'floating' ? { plannedForDay: dayDate } : {}),
});

const _repeatProjectionItemToSVE = (
  item: ScheduleProjectionRepeatItem,
  dayDate: string,
): SVE => ({
  id: item.sourceId + '_' + dayDate,
  start: item.start ?? _dayStart(dayDate),
  type:
    item.timeKind === 'timed'
      ? SVEType.ScheduledRepeatProjection
      : SVEType.RepeatProjection,
  data: item.source,
  duration: item.duration ?? 0,
  plannedForDay: dayDate,
});

const _calendarProjectionItemToSVE = (
  item: ScheduleProjectionCalendarItem,
  dayDate: string,
): SVE => ({
  id: item.sourceId + '_' + dayDate,
  start: item.start ?? _dayStart(dayDate),
  type: SVEType.CalendarEvent,
  data: {
    ...item.source,
    icon: item.icon || 'event',
  },
  duration: item.duration ?? 0,
});

const _dayStart = (dayDate: string): number => dateStrToUtcDate(dayDate).getTime();
