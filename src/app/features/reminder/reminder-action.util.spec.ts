import { createTask } from '../tasks/task.test-helper';
import {
  buildSnoozeReminderAction,
  buildTapReminderCleanupAction,
  nativeReminderKindFromReminderType,
} from './reminder-action.util';
import { TaskSharedActions } from '../../root-store/meta/task-shared.actions';

describe('reminder action utils', () => {
  it('builds normal task snooze action for task-time reminders', () => {
    const task = createTask({
      id: 'task-1',
      dueWithTime: 1000,
    });

    expect(buildSnoozeReminderAction(task, 2000, 'TASK_TIME')).toEqual(
      TaskSharedActions.reScheduleTaskWithTime({
        task,
        remindAt: 2000,
        dueWithTime: 1000,
        isMoveToBacklog: false,
      }),
    );
  });

  it('builds deadline snooze action without changing task schedule fields', () => {
    const task = createTask({
      id: 'task-1',
      deadlineDay: '2026-05-03',
      remindAt: 1000,
      dueWithTime: 1500,
    });

    expect(buildSnoozeReminderAction(task, 2000, 'TASK_DEADLINE')).toEqual(
      TaskSharedActions.setDeadline({
        taskId: 'task-1',
        deadlineDay: '2026-05-03',
        deadlineRemindAt: 2000,
      }),
    );
  });

  it('builds deadline snooze action preserving timed deadline', () => {
    const task = createTask({
      id: 'task-1',
      deadlineWithTime: 3000,
    });

    expect(buildSnoozeReminderAction(task, 2000, 'TASK_DEADLINE')).toEqual(
      TaskSharedActions.setDeadline({
        taskId: 'task-1',
        deadlineWithTime: 3000,
        deadlineRemindAt: 2000,
      }),
    );
  });

  it('builds tap cleanup by reminder kind', () => {
    expect(buildTapReminderCleanupAction('task-1', 'TASK_TIME')).toEqual(
      TaskSharedActions.dismissReminderOnly({ id: 'task-1' }),
    );
    expect(buildTapReminderCleanupAction('task-1', 'TASK_DEADLINE')).toEqual(
      TaskSharedActions.clearDeadlineReminder({ taskId: 'task-1' }),
    );
  });

  it('maps native reminderType strings to reminderKind', () => {
    expect(nativeReminderKindFromReminderType('TASK')).toBe('TASK_TIME');
    expect(nativeReminderKindFromReminderType('TASK_DEADLINE')).toBe('TASK_DEADLINE');
    expect(nativeReminderKindFromReminderType('DUE_DATE')).toBe('DUE_DATE_AUTO');
    expect(nativeReminderKindFromReminderType(undefined)).toBe('TASK_TIME');
  });
});
