import { generateNotificationId } from '../android/android-notification-id.util';
import {
  DueDateAutoReminderV2,
  ReminderV2,
  TaskDeadlineReminderV2,
  TaskTimeReminderV2,
} from './reminder-v2.model';

export type NativeReminderKind = 'TASK_TIME' | 'TASK_DEADLINE' | 'DUE_DATE_AUTO';

export type NativeReminderType = 'TASK' | 'TASK_DEADLINE' | 'DUE_DATE';

export interface NativeReminderPayload {
  notificationId: number;
  reminderId: string;
  relatedId: string;
  title: string;
  reminderType: NativeReminderType;
  reminderKind: NativeReminderKind;
  triggerAtMs: number;
}

export const reminderV2ToNativeReminderPayload = (
  reminder: ReminderV2,
): NativeReminderPayload => {
  switch (reminder.kind) {
    case 'taskTime':
      return taskTimeReminderToNativePayload(reminder);
    case 'taskDeadline':
      return taskDeadlineReminderToNativePayload(reminder);
    case 'dueDateAuto':
      return dueDateAutoReminderToNativePayload(reminder);
  }
};

export const taskTimeReminderToNativePayload = (
  reminder: TaskTimeReminderV2,
): NativeReminderPayload => ({
  notificationId: nativeNotificationIdForTaskTime(reminder.relatedId),
  reminderId: reminder.relatedId,
  relatedId: reminder.relatedId,
  title: reminder.title,
  reminderType: 'TASK',
  reminderKind: 'TASK_TIME',
  triggerAtMs: reminder.triggerAt,
});

export const taskDeadlineReminderToNativePayload = (
  reminder: TaskDeadlineReminderV2,
): NativeReminderPayload => {
  const nativeReminderId = nativeReminderIdForTaskDeadline(reminder.relatedId);

  return {
    notificationId: nativeNotificationIdForTaskDeadline(reminder.relatedId),
    reminderId: nativeReminderId,
    relatedId: reminder.relatedId,
    title: reminder.title,
    reminderType: 'TASK_DEADLINE',
    reminderKind: 'TASK_DEADLINE',
    triggerAtMs: reminder.triggerAt,
  };
};

export const dueDateAutoReminderToNativePayload = (
  reminder: DueDateAutoReminderV2,
): NativeReminderPayload => {
  return {
    notificationId: nativeNotificationIdForDueDateAuto(reminder.relatedId),
    // Preserve the current mobile due-date notification contract until the
    // native action bridge carries reminderKind end-to-end.
    reminderId: reminder.relatedId,
    relatedId: reminder.relatedId,
    title: reminder.title,
    reminderType: 'DUE_DATE',
    reminderKind: 'DUE_DATE_AUTO',
    triggerAtMs: reminder.triggerAt,
  };
};

export const nativeReminderIdForTaskDeadline = (taskId: string): string =>
  `${taskId}_deadline`;

export const nativeReminderIdForDueDateAuto = (taskId: string): string =>
  `${taskId}_dueday`;

export const nativeNotificationIdForTaskTime = (taskId: string): number =>
  generateNotificationId(taskId);

export const nativeNotificationIdForTaskDeadline = (taskId: string): number =>
  generateNotificationId(nativeReminderIdForTaskDeadline(taskId));

export const nativeNotificationIdForDueDateAuto = (taskId: string): number =>
  generateNotificationId(nativeReminderIdForDueDateAuto(taskId));
