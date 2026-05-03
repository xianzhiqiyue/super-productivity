import { Action } from '@ngrx/store';
import { NativeReminderKind } from './native-reminder-payload.util';
import { Task } from '../tasks/task.model';
import { TaskSharedActions } from '../../root-store/meta/task-shared.actions';

export const buildSnoozeReminderAction = (
  task: Task,
  newRemindAt: number,
  reminderKind: NativeReminderKind,
): Action => {
  if (reminderKind === 'TASK_DEADLINE') {
    return TaskSharedActions.setDeadline({
      taskId: task.id,
      ...(task.deadlineDay ? { deadlineDay: task.deadlineDay } : {}),
      ...(task.deadlineWithTime ? { deadlineWithTime: task.deadlineWithTime } : {}),
      deadlineRemindAt: newRemindAt,
    });
  }

  return TaskSharedActions.reScheduleTaskWithTime({
    task,
    remindAt: newRemindAt,
    dueWithTime: task.dueWithTime ?? newRemindAt,
    isMoveToBacklog: false,
  });
};

export const buildTapReminderCleanupAction = (
  taskId: string,
  reminderKind: NativeReminderKind,
): Action =>
  reminderKind === 'TASK_DEADLINE'
    ? TaskSharedActions.clearDeadlineReminder({ taskId })
    : TaskSharedActions.dismissReminderOnly({ id: taskId });

export const nativeReminderKindFromReminderType = (
  reminderType: string | undefined,
): NativeReminderKind => {
  switch (reminderType) {
    case 'TASK_DEADLINE':
      return 'TASK_DEADLINE';
    case 'DUE_DATE':
      return 'DUE_DATE_AUTO';
    default:
      return 'TASK_TIME';
  }
};
