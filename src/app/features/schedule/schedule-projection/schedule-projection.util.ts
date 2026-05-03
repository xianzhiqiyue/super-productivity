import { getDbDateStr } from '../../../util/get-db-date-str';
import { getDateTimeFromClockString } from '../../../util/get-date-time-from-clock-string';
import { isValidSplitTime } from '../../../util/is-valid-split-time';
import { dateStrToUtcDate } from '../../../util/date-str-to-utc-date';
import { getTimeLeftForTask } from '../../../util/get-time-left-for-task';
import { Task } from '../../tasks/task.model';
import { selectTaskRepeatCfgsForExactDay } from '../../task-repeat-cfg/store/task-repeat-cfg.selectors';
import { TaskRepeatCfg } from '../../task-repeat-cfg/task-repeat-cfg.model';
import { ScheduleFromCalendarEvent } from '../schedule.model';
import {
  BuildScheduleProjectionParams,
  ScheduleProjectionCalendarItem,
  ScheduleProjectionDay,
  ScheduleProjectionDeadlineItem,
  ScheduleProjectionItem,
  ScheduleProjectionRepeatItem,
} from './schedule-projection.model';

export const getProjectionDayForTimestamp = (
  timestamp: number,
  startOfNextDayDiffMs: number,
): string => getDbDateStr(new Date(timestamp - startOfNextDayDiffMs));

export const buildScheduleProjection = ({
  dayDates,
  todayStr,
  startOfNextDayDiffMs,
  tasks,
  plannerDayMap = {},
  repeatCfgs = [],
  calendarEntries = [],
  options = {},
}: BuildScheduleProjectionParams): ScheduleProjectionDay[] => {
  const daySet = new Set(dayDates);
  const projectedByDay = new Map(
    dayDates.map((dayDate) => [
      dayDate,
      {
        dayDate,
        timed: [],
        allDay: [],
        floating: [],
        deadlines: [],
      } satisfies ScheduleProjectionDay,
    ]),
  );
  const plannedFloatingTaskIdsByDay = _getPlannedFloatingTaskIdsByDay(plannerDayMap);

  tasks
    .filter((task) => options.includeDone || !task.isDone)
    .forEach((task) => {
      taskToProjectionItems(task, {
        daySet,
        startOfNextDayDiffMs,
        plannedFloatingTaskIdsByDay,
        includeDeadlines: options.includeDeadlines !== false,
      }).forEach((item) => _pushProjectionItem(projectedByDay, item));
    });

  if (options.includeFloatingPlannedTasks !== false) {
    Object.entries(plannerDayMap).forEach(([day, plannedTasks]) => {
      if (!daySet.has(day)) return;
      plannedTasks
        .filter((task) => options.includeDone || !task.isDone)
        .filter((task) => typeof task.dueWithTime !== 'number')
        .forEach((task) =>
          _pushProjectionItem(projectedByDay, {
            id: `task:${task.id}:planned:${day}`,
            kind: 'task',
            timeKind: 'floating',
            sourceId: task.id,
            day,
            title: task.title,
            isDone: task.isDone,
            isMutable: true,
            source: task,
          }),
        );
    });
  }

  dayDates.forEach((day) => {
    repeatCfgToProjectionItems(repeatCfgs, day).forEach((item) =>
      _pushProjectionItem(projectedByDay, item),
    );
  });

  calendarEntries
    .flatMap((entry) => entry.items)
    .forEach((calendarEvent) => {
      const item = calendarEventToProjectionItem(calendarEvent, startOfNextDayDiffMs);
      if (!daySet.has(item.day)) return;
      if (item.timeKind === 'allDay' && options.includeAllDayCalendarEvents === false) {
        return;
      }
      _pushProjectionItem(projectedByDay, item);
    });

  return dayDates.map((dayDate) => {
    const day = projectedByDay.get(dayDate)!;
    return {
      ...day,
      timed: _sortByStart(day.timed),
      allDay: _sortByTitle(day.allDay),
      floating: day.floating,
      deadlines: _sortByStart(day.deadlines) as ScheduleProjectionDeadlineItem[],
    };
  });
};

export const taskToProjectionItems = (
  task: Task,
  {
    daySet,
    startOfNextDayDiffMs,
    plannedFloatingTaskIdsByDay = {},
    includeDeadlines = true,
  }: {
    daySet: Set<string>;
    startOfNextDayDiffMs: number;
    plannedFloatingTaskIdsByDay?: Record<string, Set<string>>;
    includeDeadlines?: boolean;
  },
): ScheduleProjectionItem[] => {
  const items: ScheduleProjectionItem[] = [];

  if (typeof task.dueWithTime === 'number') {
    const day = getProjectionDayForTimestamp(task.dueWithTime, startOfNextDayDiffMs);
    if (daySet.has(day)) {
      const duration = Math.max(getTimeLeftForTask(task), 0);
      items.push({
        id: `task:${task.id}:time`,
        kind: 'task',
        timeKind: 'timed',
        sourceId: task.id,
        day,
        title: task.title,
        start: task.dueWithTime,
        end: task.dueWithTime + duration,
        duration,
        isDone: task.isDone,
        isMutable: true,
        source: task,
      });
    }
  } else if (task.dueDay && daySet.has(task.dueDay)) {
    const isPlannedFloating = plannedFloatingTaskIdsByDay[task.dueDay]?.has(task.id);
    if (!isPlannedFloating) {
      items.push({
        id: `task:${task.id}:day:${task.dueDay}`,
        kind: 'task',
        timeKind: 'allDay',
        sourceId: task.id,
        day: task.dueDay,
        title: task.title,
        isDone: task.isDone,
        isMutable: true,
        source: task,
      });
    }
  }

  if (includeDeadlines) {
    const deadline = deadlineToProjectionItem(task, daySet, startOfNextDayDiffMs);
    if (deadline) {
      items.push(deadline);
    }
  }

  return items;
};

export const deadlineToProjectionItem = (
  task: Task,
  daySet: Set<string>,
  startOfNextDayDiffMs: number,
): ScheduleProjectionDeadlineItem | null => {
  if (typeof task.deadlineWithTime === 'number') {
    const day = getProjectionDayForTimestamp(task.deadlineWithTime, startOfNextDayDiffMs);
    if (!daySet.has(day)) return null;
    return {
      id: `task:${task.id}:deadline`,
      kind: 'deadline',
      timeKind: 'timed',
      sourceId: task.id,
      day,
      title: task.title,
      start: task.deadlineWithTime,
      end: task.deadlineWithTime,
      duration: 0,
      isDone: task.isDone,
      isMutable: true,
      source: task,
    };
  }

  if (task.deadlineDay && daySet.has(task.deadlineDay)) {
    return {
      id: `task:${task.id}:deadline`,
      kind: 'deadline',
      timeKind: 'allDay',
      sourceId: task.id,
      day: task.deadlineDay,
      title: task.title,
      isDone: task.isDone,
      isMutable: true,
      source: task,
    };
  }

  return null;
};

export const repeatCfgToProjectionItems = (
  repeatCfgs: TaskRepeatCfg[],
  day: string,
): ScheduleProjectionRepeatItem[] => {
  const dayTimestamp = dateStrToUtcDate(day).getTime();
  return selectTaskRepeatCfgsForExactDay
    .projector(repeatCfgs, { dayDate: dayTimestamp })
    .map((repeatCfg) => {
      if (repeatCfg.startTime && isValidSplitTime(repeatCfg.startTime)) {
        const start = getDateTimeFromClockString(repeatCfg.startTime, dayTimestamp);
        const duration = repeatCfg.defaultEstimate || 0;
        return {
          id: `repeat:${repeatCfg.id}:${day}`,
          kind: 'repeatProjection',
          timeKind: 'timed',
          sourceId: repeatCfg.id,
          day,
          title: repeatCfg.title || '',
          start,
          end: start + duration,
          duration,
          isMutable: false,
          source: repeatCfg,
        } satisfies ScheduleProjectionRepeatItem;
      }

      return {
        id: `repeat:${repeatCfg.id}:${day}`,
        kind: 'repeatProjection',
        timeKind: 'floating',
        sourceId: repeatCfg.id,
        day,
        title: repeatCfg.title || '',
        duration: repeatCfg.defaultEstimate || 0,
        isMutable: false,
        source: repeatCfg,
      } satisfies ScheduleProjectionRepeatItem;
    });
};

export const calendarEventToProjectionItem = (
  calendarEvent: ScheduleFromCalendarEvent,
  startOfNextDayDiffMs: number,
): ScheduleProjectionCalendarItem => {
  const day = getProjectionDayForTimestamp(calendarEvent.start, startOfNextDayDiffMs);
  const duration = calendarEvent.duration || 0;
  return {
    id: `calendar:${calendarEvent.id}`,
    kind: 'calendarEvent',
    timeKind: calendarEvent.isAllDay ? 'allDay' : 'timed',
    sourceId: calendarEvent.id,
    day,
    title: calendarEvent.title,
    start: calendarEvent.isAllDay ? undefined : calendarEvent.start,
    end: calendarEvent.isAllDay ? undefined : calendarEvent.start + duration,
    duration,
    icon: calendarEvent.icon,
    isMutable: false,
    source: calendarEvent,
  };
};

const _pushProjectionItem = (
  projectedByDay: Map<string, ScheduleProjectionDay>,
  item: ScheduleProjectionItem,
): void => {
  const day = projectedByDay.get(item.day);
  if (!day) return;

  if (item.kind === 'deadline') {
    day.deadlines.push(item);
  } else if (item.timeKind === 'timed') {
    day.timed.push(item);
  } else if (item.timeKind === 'allDay') {
    day.allDay.push(item);
  } else {
    day.floating.push(item);
  }
};

const _getPlannedFloatingTaskIdsByDay = (
  plannerDayMap: Record<string, Task[]>,
): Record<string, Set<string>> =>
  Object.fromEntries(
    Object.entries(plannerDayMap).map(([day, tasks]) => [
      day,
      new Set(
        tasks
          .filter((task) => typeof task.dueWithTime !== 'number')
          .map((task) => task.id),
      ),
    ]),
  );

const _sortByStart = (items: ScheduleProjectionItem[]): ScheduleProjectionItem[] =>
  [...items].sort((a, b) => (a.start ?? 0) - (b.start ?? 0));

const _sortByTitle = (items: ScheduleProjectionItem[]): ScheduleProjectionItem[] =>
  [...items].sort((a, b) => a.title.localeCompare(b.title));
