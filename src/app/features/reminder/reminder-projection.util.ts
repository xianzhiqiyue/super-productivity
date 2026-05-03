import { Task } from '../tasks/task.model';
import {
  DueDateAutoReminderV2,
  ReminderV2,
  TaskDeadlineReminderV2,
  TaskTimeReminderV2,
} from './reminder-v2.model';

export interface BuildReminderProjectionParams {
  tasks: Task[];
  now?: number;
  dueDateAuto?: {
    isEnabled: boolean;
    notificationHour: number;
  };
  includePast?: boolean;
}

export const buildReminderProjection = ({
  tasks,
  now = Date.now(),
  dueDateAuto,
  includePast = true,
}: BuildReminderProjectionParams): ReminderV2[] => {
  const reminders = tasks
    .filter((task) => !task.isDone)
    .flatMap((task) => [
      taskTimeReminderFromTask(task),
      taskDeadlineReminderFromTask(task),
      dueDateAutoReminderFromTask(task, dueDateAuto),
    ])
    .filter((reminder): reminder is ReminderV2 => !!reminder);

  return includePast
    ? reminders
    : reminders.filter((reminder) => reminder.triggerAt > now);
};

export const taskTimeReminderFromTask = (task: Task): TaskTimeReminderV2 | null => {
  if (typeof task.remindAt !== 'number' || !Number.isFinite(task.remindAt)) {
    return null;
  }

  return {
    id: reminderV2IdForTaskTime(task.id),
    kind: 'taskTime',
    relatedId: task.id,
    title: task.title,
    triggerAt: task.remindAt,
    dueWithTime: task.dueWithTime,
    remindAt: task.remindAt,
    isEnabled: true,
  };
};

export const taskDeadlineReminderFromTask = (
  task: Task,
): TaskDeadlineReminderV2 | null => {
  if (
    typeof task.deadlineRemindAt !== 'number' ||
    !Number.isFinite(task.deadlineRemindAt)
  ) {
    return null;
  }

  const deadlineAt =
    typeof task.deadlineWithTime === 'number'
      ? task.deadlineWithTime
      : task.deadlineDay || task.deadlineRemindAt;

  return {
    id: reminderV2IdForTaskDeadline(task.id),
    kind: 'taskDeadline',
    relatedId: task.id,
    title: task.title,
    triggerAt: task.deadlineRemindAt,
    deadlineAt,
    remindAt: task.deadlineRemindAt,
    isEnabled: true,
  };
};

export const dueDateAutoReminderFromTask = (
  task: Task,
  dueDateAuto?: BuildReminderProjectionParams['dueDateAuto'],
): DueDateAutoReminderV2 | null => {
  if (!dueDateAuto?.isEnabled || !task.dueDay || typeof task.remindAt === 'number') {
    return null;
  }

  const notificationHour = _clampNotificationHour(dueDateAuto.notificationHour);
  const triggerAt = new Date(
    `${task.dueDay}T${String(notificationHour).padStart(2, '0')}:00:00`,
  ).getTime();

  if (!Number.isFinite(triggerAt)) {
    return null;
  }

  return {
    id: reminderV2IdForDueDateAuto(task.id, task.dueDay),
    kind: 'dueDateAuto',
    relatedId: task.id,
    title: task.title,
    triggerAt,
    dueDay: task.dueDay,
    notificationHour,
    isEnabled: true,
  };
};

export const reminderV2IdForTaskTime = (taskId: string): string =>
  `task:${taskId}:time:primary`;

export const reminderV2IdForTaskDeadline = (taskId: string): string =>
  `task:${taskId}:deadline:primary`;

export const reminderV2IdForDueDateAuto = (taskId: string, dueDay: string): string =>
  `task:${taskId}:dueday:${dueDay}`;

const _clampNotificationHour = (hour: number): number =>
  Math.floor(Math.max(0, Math.min(23, hour || 0)));
