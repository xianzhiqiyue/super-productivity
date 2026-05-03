import {
  parseReminderDoneQueue,
  parseReminderSnoozeQueue,
  parseReminderTapQueue,
} from './android-interface';

describe('android reminder queue parsing', () => {
  it('parses legacy tap task id values', () => {
    expect(parseReminderTapQueue('task-1')).toEqual({
      taskId: 'task-1',
      reminderKind: 'TASK_TIME',
    });
  });

  it('parses typed tap events', () => {
    expect(
      parseReminderTapQueue(
        JSON.stringify({ taskId: 'task-1', reminderKind: 'TASK_DEADLINE' }),
      ),
    ).toEqual({
      taskId: 'task-1',
      reminderKind: 'TASK_DEADLINE',
    });
  });

  it('parses legacy and typed done queue entries', () => {
    expect(
      parseReminderDoneQueue(
        JSON.stringify(['task-1', { taskId: 'task-2', reminderKind: 'DUE_DATE_AUTO' }]),
      ),
    ).toEqual([
      { taskId: 'task-1', reminderKind: 'TASK_TIME' },
      { taskId: 'task-2', reminderKind: 'DUE_DATE_AUTO' },
    ]);
  });

  it('parses typed snooze queue entries', () => {
    expect(
      parseReminderSnoozeQueue(
        JSON.stringify([
          { taskId: 'task-1', reminderKind: 'TASK_DEADLINE', newRemindAt: 123 },
        ]),
      ),
    ).toEqual([{ taskId: 'task-1', reminderKind: 'TASK_DEADLINE', newRemindAt: 123 }]);
  });

  it('defaults unknown reminder kinds to task-time for compatibility', () => {
    expect(
      parseReminderTapQueue(JSON.stringify({ taskId: 'task-1', reminderKind: 'OTHER' })),
    ).toEqual({
      taskId: 'task-1',
      reminderKind: 'TASK_TIME',
    });
  });
});
