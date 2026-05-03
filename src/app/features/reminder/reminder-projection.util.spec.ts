import { createTask } from '../tasks/task.test-helper';
import {
  buildReminderProjection,
  dueDateAutoReminderFromTask,
  reminderV2IdForDueDateAuto,
  reminderV2IdForTaskDeadline,
  reminderV2IdForTaskTime,
  taskDeadlineReminderFromTask,
  taskTimeReminderFromTask,
} from './reminder-projection.util';

const H = 60 * 60 * 1000;
const at = (day: string, hour: number): number =>
  new Date(`${day}T${String(hour).padStart(2, '0')}:00:00`).getTime();

describe('reminder projection', () => {
  it('maps task.remindAt to taskTime reminder', () => {
    const task = createTask({
      id: 'task-1',
      title: 'Timed task',
      dueWithTime: at('2026-05-03', 10),
      remindAt: at('2026-05-03', 9),
    });

    expect(taskTimeReminderFromTask(task)).toEqual({
      id: 'task:task-1:time:primary',
      kind: 'taskTime',
      relatedId: 'task-1',
      title: 'Timed task',
      triggerAt: at('2026-05-03', 9),
      dueWithTime: at('2026-05-03', 10),
      remindAt: at('2026-05-03', 9),
      isEnabled: true,
    });
  });

  it('ignores missing or invalid task.remindAt', () => {
    expect(taskTimeReminderFromTask(createTask({ id: 'task-1' }))).toBeNull();
    expect(
      taskTimeReminderFromTask(createTask({ id: 'task-2', remindAt: NaN })),
    ).toBeNull();
  });

  it('maps deadline reminder with timed deadline', () => {
    const task = createTask({
      id: 'task-1',
      title: 'Deadline task',
      deadlineWithTime: at('2026-05-03', 17),
      deadlineRemindAt: at('2026-05-03', 16),
    });

    expect(taskDeadlineReminderFromTask(task)).toEqual({
      id: 'task:task-1:deadline:primary',
      kind: 'taskDeadline',
      relatedId: 'task-1',
      title: 'Deadline task',
      triggerAt: at('2026-05-03', 16),
      deadlineAt: at('2026-05-03', 17),
      remindAt: at('2026-05-03', 16),
      isEnabled: true,
    });
  });

  it('maps deadline reminder with day-only deadline', () => {
    const task = createTask({
      id: 'task-1',
      title: 'Deadline task',
      deadlineDay: '2026-05-03',
      deadlineRemindAt: at('2026-05-03', 9),
    });

    expect(taskDeadlineReminderFromTask(task)).toEqual(
      jasmine.objectContaining({
        kind: 'taskDeadline',
        deadlineAt: '2026-05-03',
        remindAt: at('2026-05-03', 9),
      }),
    );
  });

  it('ignores missing or invalid deadlineRemindAt', () => {
    expect(taskDeadlineReminderFromTask(createTask({ id: 'task-1' }))).toBeNull();
    expect(
      taskDeadlineReminderFromTask(
        createTask({ id: 'task-2', deadlineRemindAt: Infinity }),
      ),
    ).toBeNull();
  });

  it('maps dueDay auto reminder when enabled and no explicit remindAt exists', () => {
    const task = createTask({
      id: 'task-1',
      title: 'Due day task',
      dueDay: '2026-05-03',
    });

    expect(
      dueDateAutoReminderFromTask(task, {
        isEnabled: true,
        notificationHour: 9,
      }),
    ).toEqual({
      id: 'task:task-1:dueday:2026-05-03',
      kind: 'dueDateAuto',
      relatedId: 'task-1',
      title: 'Due day task',
      triggerAt: at('2026-05-03', 9),
      dueDay: '2026-05-03',
      notificationHour: 9,
      isEnabled: true,
    });
  });

  it('does not create dueDay auto reminder when disabled, no dueDay, or explicit remindAt exists', () => {
    expect(
      dueDateAutoReminderFromTask(createTask({ id: 'task-1', dueDay: '2026-05-03' }), {
        isEnabled: false,
        notificationHour: 9,
      }),
    ).toBeNull();
    expect(
      dueDateAutoReminderFromTask(createTask({ id: 'task-2' }), {
        isEnabled: true,
        notificationHour: 9,
      }),
    ).toBeNull();
    expect(
      dueDateAutoReminderFromTask(
        createTask({ id: 'task-3', dueDay: '2026-05-03', remindAt: at('2026-05-03', 8) }),
        { isEnabled: true, notificationHour: 9 },
      ),
    ).toBeNull();
  });

  it('clamps dueDay auto notification hour', () => {
    const task = createTask({
      id: 'task-1',
      title: 'Due day task',
      dueDay: '2026-05-03',
    });

    expect(
      dueDateAutoReminderFromTask(task, {
        isEnabled: true,
        notificationHour: 99,
      })?.notificationHour,
    ).toBe(23);
    expect(
      dueDateAutoReminderFromTask(task, {
        isEnabled: true,
        notificationHour: -1,
      })?.notificationHour,
    ).toBe(0);
  });

  it('builds projection for all supported current reminder sources', () => {
    const taskWithReminder = createTask({
      id: 'time',
      title: 'Time',
      remindAt: at('2026-05-03', 9),
    });
    const taskWithDeadline = createTask({
      id: 'deadline',
      title: 'Deadline',
      deadlineDay: '2026-05-03',
      deadlineRemindAt: at('2026-05-03', 8),
    });
    const taskWithDueDay = createTask({
      id: 'dueday',
      title: 'Due day',
      dueDay: '2026-05-03',
    });

    const result = buildReminderProjection({
      tasks: [taskWithReminder, taskWithDeadline, taskWithDueDay],
      dueDateAuto: { isEnabled: true, notificationHour: 9 },
    });

    expect(result.map((reminder) => reminder.kind)).toEqual([
      'taskTime',
      'taskDeadline',
      'dueDateAuto',
    ]);
    expect(result.map((reminder) => reminder.relatedId)).toEqual([
      'time',
      'deadline',
      'dueday',
    ]);
  });

  it('excludes done tasks and optionally filters past reminders', () => {
    const past = createTask({
      id: 'past',
      remindAt: at('2026-05-03', 8),
    });
    const future = createTask({
      id: 'future',
      remindAt: at('2026-05-03', 10),
    });
    const done = createTask({
      id: 'done',
      isDone: true,
      remindAt: at('2026-05-03', 10),
    });

    const result = buildReminderProjection({
      tasks: [past, future, done],
      now: at('2026-05-03', 9),
      includePast: false,
    });

    expect(result.map((reminder) => reminder.relatedId)).toEqual(['future']);
  });

  it('exposes stable ID helpers', () => {
    expect(reminderV2IdForTaskTime('task-1')).toBe('task:task-1:time:primary');
    expect(reminderV2IdForTaskDeadline('task-1')).toBe('task:task-1:deadline:primary');
    expect(reminderV2IdForDueDateAuto('task-1', '2026-05-03')).toBe(
      'task:task-1:dueday:2026-05-03',
    );
  });

  it('keeps reminders exactly at now out of future-only projection', () => {
    const task = createTask({
      id: 'now',
      remindAt: at('2026-05-03', 9),
    });

    expect(
      buildReminderProjection({
        tasks: [task],
        now: at('2026-05-03', 9),
        includePast: false,
      }),
    ).toEqual([]);
  });

  it('uses current projection only and does not model persistent reminders yet', () => {
    const task = createTask({
      id: 'task-1',
      remindAt: at('2026-05-03', 9) + H,
    });

    expect(buildReminderProjection({ tasks: [task] })[0].kind).toBe('taskTime');
  });
});
