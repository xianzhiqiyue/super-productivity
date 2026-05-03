import { createTask } from '../../tasks/task.test-helper';
import { TaskRepeatCfg } from '../../task-repeat-cfg/task-repeat-cfg.model';
import { SVEType } from '../schedule.const';
import { ScheduleFromCalendarEvent } from '../schedule.model';
import { buildScheduleProjection } from './schedule-projection.util';
import {
  scheduleProjectionItemToSVE,
  scheduleProjectionToScheduleDays,
} from './schedule-projection-to-schedule-day.util';

const M = 60 * 1000;
const H = 60 * M;
const dayStart = (day: string): number => new Date(`${day}T00:00:00`).getTime();
const at = (day: string, hour: number): number => dayStart(day) + hoursToMs(hour);
const hoursToMs = (hour: number): number => hour * H;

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

describe('scheduleProjectionToScheduleDays', () => {
  it('maps projection buckets to current ScheduleDay/SVE structures', () => {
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

    const projectionDays = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [scheduledTask, dateOnlyTask, plannerFloatingTask],
      plannerDayMap: { ['2026-05-03']: [plannerFloatingTask] },
      repeatCfgs: [scheduledRepeat, floatingRepeat],
      calendarEntries: [{ items: [calendarEvent] }],
    });

    const result = scheduleProjectionToScheduleDays(projectionDays, '2026-05-03');

    expect(result).toEqual([
      jasmine.objectContaining({
        dayDate: '2026-05-03',
        beyondBudgetTasks: [],
        isToday: true,
      }),
    ]);
    expect(result[0].entries.map(({ id, type }) => ({ id, type }))).toEqual([
      { id: 'planner-floating-task', type: SVEType.TaskPlannedForDay },
      { id: 'repeat-floating_2026-05-03', type: SVEType.RepeatProjection },
      { id: 'date-only-task', type: SVEType.TaskPlannedForDay },
      { id: 'repeat-scheduled_2026-05-03', type: SVEType.ScheduledRepeatProjection },
      { id: 'scheduled-task', type: SVEType.ScheduledTask },
      { id: 'calendar-event_2026-05-03', type: SVEType.CalendarEvent },
    ]);
    expect(
      result[0].entries.find((entry) => entry.id === 'planner-floating-task'),
    ).toEqual(
      jasmine.objectContaining({
        plannedForDay: '2026-05-03',
        data: plannerFloatingTask,
      }),
    );
    expect(
      result[0].entries.find((entry) => entry.id === 'calendar-event_2026-05-03'),
    ).toEqual(
      jasmine.objectContaining({
        data: jasmine.objectContaining({
          id: 'calendar-event',
          icon: 'event',
        }),
        duration: H,
      }),
    );
  });

  it('keeps deadline projection items explicit because current Schedule SVE has no deadline type', () => {
    const taskWithDeadline = createTask({
      id: 'deadline-task',
      title: 'Deadline task',
      deadlineWithTime: at('2026-05-03', 17),
    });
    const [projectionDay] = buildScheduleProjection({
      dayDates: ['2026-05-03'],
      todayStr: '2026-05-03',
      startOfNextDayDiffMs: 0,
      tasks: [taskWithDeadline],
    });

    expect(() =>
      scheduleProjectionItemToSVE(projectionDay.deadlines[0], '2026-05-03'),
    ).toThrowError('Deadline projection items do not have a current Schedule SVE type');
    expect(
      scheduleProjectionToScheduleDays([projectionDay], '2026-05-03')[0].entries,
    ).toEqual([]);
  });
});
