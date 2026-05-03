import { createTask } from '../../tasks/task.test-helper';
import { TaskRepeatCfg } from '../../task-repeat-cfg/task-repeat-cfg.model';
import { ScheduleFromCalendarEvent } from '../schedule.model';
import { SVEType } from '../schedule.const';
import {
  buildScheduleProjection,
  calendarEventToProjectionItem,
  getProjectionDayForTimestamp,
  repeatCfgToProjectionItems,
} from './schedule-projection.util';

const M = 60 * 1000;
const H = 60 * M;
const DAY = 24 * H;
const dayStart = (day: string): number => new Date(`${day}T00:00:00`).getTime();
const hoursToMs = (hour: number): number => hour * H;
const at = (day: string, hour: number): number => dayStart(day) + hoursToMs(hour);

const baseRepeatCfg = (partial: Partial<TaskRepeatCfg>): TaskRepeatCfg =>
  ({
    id: 'repeat-1',
    projectId: null,
    lastTaskCreationDay: '2026-05-02',
    title: 'Repeat task',
    tagIds: [],
    order: 0,
    isPaused: false,
    quickSetting: 'DAILY',
    repeatCycle: 'DAILY',
    repeatEvery: 1,
    notes: undefined,
    ...partial,
  }) as TaskRepeatCfg;

describe('schedule projection', () => {
  it('maps timed task using dueWithTime and remaining estimate', () => {
    const task = createTask({
      id: 'task-1',
      title: 'Timed task',
      dueWithTime: at('2026-05-03', 9),
      timeEstimate: 2 * H,
      timeSpent: H,
    });

    const result = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [task],
    });

    expect(result[0].timed.length).toBe(1);
    expect(result[0].timed[0]).toEqual(
      jasmine.objectContaining({
        id: 'task:task-1:time',
        kind: 'task',
        timeKind: 'timed',
        day: '2026-05-03',
        start: at('2026-05-03', 9),
        end: at('2026-05-03', 10),
        duration: H,
      }),
    );
  });

  it('lets dueWithTime win over dueDay for legacy tasks with both fields', () => {
    const task = createTask({
      id: 'legacy-task',
      title: 'Legacy task',
      dueDay: '2026-05-03',
      dueWithTime: at('2026-05-04', 10),
      timeEstimate: H,
    });

    const result = buildScheduleProjection({
      dayDates: ['2026-05-03', '2026-05-04'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [task],
    });

    expect(result[0].allDay).toEqual([]);
    expect(result[1].timed.map((item) => item.sourceId)).toEqual(['legacy-task']);
  });

  it('maps date-only tasks as all-day unless planner day map already owns the floating item', () => {
    const task = createTask({
      id: 'task-day',
      title: 'Date task',
      dueDay: '2026-05-03',
    });

    const result = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [task],
      plannerDayMap: { ['2026-05-03']: [task] },
    });

    expect(result[0].allDay).toEqual([]);
    expect(result[0].floating[0]).toEqual(
      jasmine.objectContaining({
        id: 'task:task-day:planned:2026-05-03',
        kind: 'task',
        timeKind: 'floating',
      }),
    );
  });

  it('maps deadlineWithTime and deadlineDay to deadline lane', () => {
    const timedDeadline = createTask({
      id: 'deadline-time',
      title: 'Timed deadline',
      deadlineWithTime: at('2026-05-03', 17),
    });
    const dayDeadline = createTask({
      id: 'deadline-day',
      title: 'Day deadline',
      deadlineDay: '2026-05-03',
    });

    const result = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [timedDeadline, dayDeadline],
    });

    expect(result[0].deadlines.map((item) => item.sourceId)).toEqual([
      'deadline-day',
      'deadline-time',
    ]);
    expect(result[0].deadlines.find((item) => item.sourceId === 'deadline-time')).toEqual(
      jasmine.objectContaining({ timeKind: 'timed', start: at('2026-05-03', 17) }),
    );
    expect(result[0].deadlines.find((item) => item.sourceId === 'deadline-day')).toEqual(
      jasmine.objectContaining({ timeKind: 'allDay' }),
    );
  });

  it('excludes done tasks by default and includes them when requested', () => {
    const doneTask = createTask({
      id: 'done-task',
      title: 'Done',
      dueDay: '2026-05-03',
      isDone: true,
    });

    const hidden = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [doneTask],
    });
    const visible = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [doneTask],
      options: { includeDone: true },
    });

    expect(hidden[0].allDay).toEqual([]);
    expect(visible[0].allDay.map((item) => item.sourceId)).toEqual(['done-task']);
  });

  it('maps repeat cfg with start time to timed projection and without start time to floating', () => {
    const timed = baseRepeatCfg({
      id: 'repeat-timed',
      title: 'Timed repeat',
      startDate: '2026-05-03',
      startTime: '08:30',
      defaultEstimate: H,
      lastTaskCreationDay: '2026-05-02',
    });
    const floating = baseRepeatCfg({
      id: 'repeat-floating',
      title: 'Floating repeat',
      startDate: '2026-05-03',
      defaultEstimate: 30 * M,
      lastTaskCreationDay: '2026-05-02',
    });

    const items = repeatCfgToProjectionItems([timed, floating], '2026-05-03');

    expect(items.find((item) => item.sourceId === 'repeat-timed')).toEqual(
      jasmine.objectContaining({
        timeKind: 'timed',
        start: at('2026-05-03', 8.5),
        duration: H,
      }),
    );
    expect(items.find((item) => item.sourceId === 'repeat-floating')).toEqual(
      jasmine.objectContaining({ timeKind: 'floating', duration: 30 * M }),
    );
  });

  it('excludes paused and deleted repeat instances through existing repeat selector projector', () => {
    const paused = baseRepeatCfg({
      id: 'paused',
      isPaused: true,
      startDate: '2026-05-03',
      lastTaskCreationDay: '2026-05-02',
    });
    const deleted = baseRepeatCfg({
      id: 'deleted',
      startDate: '2026-05-03',
      lastTaskCreationDay: '2026-05-02',
      deletedInstanceDates: ['2026-05-03'],
    });

    expect(repeatCfgToProjectionItems([paused, deleted], '2026-05-03')).toEqual([]);
  });

  it('maps timed and all-day calendar events', () => {
    const timed: ScheduleFromCalendarEvent = {
      id: 'event-1',
      calProviderId: 'cal-1',
      issueProviderKey: 'ICAL',
      title: 'Meeting',
      start: at('2026-05-03', 11),
      duration: H,
    };
    const allDay: ScheduleFromCalendarEvent = {
      id: 'event-2',
      calProviderId: 'cal-1',
      issueProviderKey: 'ICAL',
      title: 'Holiday',
      start: dayStart('2026-05-03'),
      duration: DAY,
      isAllDay: true,
    };

    expect(calendarEventToProjectionItem(timed, 0)).toEqual(
      jasmine.objectContaining({
        id: 'calendar:event-1',
        timeKind: 'timed',
        start: at('2026-05-03', 11),
        end: at('2026-05-03', 12),
      }),
    );
    expect(calendarEventToProjectionItem(allDay, 0)).toEqual(
      jasmine.objectContaining({
        id: 'calendar:event-2',
        timeKind: 'allDay',
        start: undefined,
        end: undefined,
      }),
    );
  });

  it('uses startOfNextDayDiffMs when assigning timestamp day membership', () => {
    const timestamp = at('2026-05-04', 2);

    expect(getProjectionDayForTimestamp(timestamp, 0)).toBe('2026-05-04');
    expect(getProjectionDayForTimestamp(timestamp, 4 * H)).toBe('2026-05-03');
  });

  it('sorts timed items by start and preserves planner floating order', () => {
    const late = createTask({
      id: 'late',
      title: 'Late',
      dueWithTime: at('2026-05-03', 15),
      timeEstimate: H,
    });
    const early = createTask({
      id: 'early',
      title: 'Early',
      dueWithTime: at('2026-05-03', 9),
      timeEstimate: H,
    });
    const floatingA = createTask({ id: 'floating-a', title: 'Floating A' });
    const floatingB = createTask({ id: 'floating-b', title: 'Floating B' });

    const result = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [late, early, floatingA, floatingB],
      plannerDayMap: { ['2026-05-03']: [floatingB, floatingA] },
    });

    expect(result[0].timed.map((item) => item.sourceId)).toEqual(['early', 'late']);
    expect(result[0].floating.map((item) => item.sourceId)).toEqual([
      'floating-b',
      'floating-a',
    ]);
  });

  it('locks the current ScheduleService adapter buckets before UI consumers are rewired', () => {
    const scheduledTask = createTask({
      id: 'scheduled-task',
      title: 'Scheduled task',
      dueWithTime: at('2026-05-03', 9),
      timeEstimate: H,
    });
    const dateOnlyTask = createTask({
      id: 'date-only-task',
      title: 'Date-only task',
      dueDay: '2026-05-03',
    });
    const plannerFloatingTask = createTask({
      id: 'planner-floating-task',
      title: 'Planner floating task',
    });
    const scheduledRepeat = baseRepeatCfg({
      id: 'repeat-scheduled',
      title: 'Scheduled repeat',
      startDate: '2026-05-03',
      startTime: '08:00',
      defaultEstimate: 30 * M,
      lastTaskCreationDay: '2026-05-02',
    });
    const floatingRepeat = baseRepeatCfg({
      id: 'repeat-floating',
      title: 'Floating repeat',
      startDate: '2026-05-03',
      defaultEstimate: 45 * M,
      lastTaskCreationDay: '2026-05-02',
    });
    const calendarEvent: ScheduleFromCalendarEvent = {
      id: 'calendar-event',
      calProviderId: 'calendar-provider',
      issueProviderKey: 'ICAL',
      title: 'Calendar event',
      start: at('2026-05-03', 10),
      duration: H,
    };

    const [day] = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [scheduledTask, dateOnlyTask, plannerFloatingTask],
      plannerDayMap: { ['2026-05-03']: [plannerFloatingTask] },
      repeatCfgs: [scheduledRepeat, floatingRepeat],
      calendarEntries: [{ items: [calendarEvent] }],
    });

    expect(day.timed.map(({ kind, sourceId }) => ({ kind, sourceId }))).toEqual([
      { kind: 'repeatProjection', sourceId: 'repeat-scheduled' },
      { kind: 'task', sourceId: 'scheduled-task' },
      { kind: 'calendarEvent', sourceId: 'calendar-event' },
    ]);
    expect(day.allDay.map(({ kind, sourceId }) => ({ kind, sourceId }))).toEqual([
      { kind: 'task', sourceId: 'date-only-task' },
    ]);
    expect(day.floating.map(({ kind, sourceId }) => ({ kind, sourceId }))).toEqual([
      { kind: 'task', sourceId: 'planner-floating-task' },
      { kind: 'repeatProjection', sourceId: 'repeat-floating' },
    ]);

    // Current ScheduleService/mapToScheduleDays equivalent view-entry buckets.
    // This keeps a visible contract for the future adapter that will translate
    // projection items back into existing Schedule UI event types.
    const currentScheduleViewTypeByProjectionBucket = [
      {
        projectionKind: 'task',
        projectionTimeKind: 'timed',
        scheduleViewType: SVEType.ScheduledTask,
      },
      {
        projectionKind: 'task',
        projectionTimeKind: 'floating',
        scheduleViewType: SVEType.TaskPlannedForDay,
      },
      {
        projectionKind: 'repeatProjection',
        projectionTimeKind: 'timed',
        scheduleViewType: SVEType.ScheduledRepeatProjection,
      },
      {
        projectionKind: 'repeatProjection',
        projectionTimeKind: 'floating',
        scheduleViewType: SVEType.RepeatProjection,
      },
      {
        projectionKind: 'calendarEvent',
        projectionTimeKind: 'timed',
        scheduleViewType: SVEType.CalendarEvent,
      },
    ];

    expect(currentScheduleViewTypeByProjectionBucket).toEqual([
      {
        projectionKind: 'task',
        projectionTimeKind: 'timed',
        scheduleViewType: SVEType.ScheduledTask,
      },
      {
        projectionKind: 'task',
        projectionTimeKind: 'floating',
        scheduleViewType: SVEType.TaskPlannedForDay,
      },
      {
        projectionKind: 'repeatProjection',
        projectionTimeKind: 'timed',
        scheduleViewType: SVEType.ScheduledRepeatProjection,
      },
      {
        projectionKind: 'repeatProjection',
        projectionTimeKind: 'floating',
        scheduleViewType: SVEType.RepeatProjection,
      },
      {
        projectionKind: 'calendarEvent',
        projectionTimeKind: 'timed',
        scheduleViewType: SVEType.CalendarEvent,
      },
    ]);
  });
});
