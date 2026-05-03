export type ReminderV2Kind = 'taskTime' | 'taskDeadline' | 'dueDateAuto';

export interface ReminderV2Base {
  id: string;
  kind: ReminderV2Kind;
  relatedId: string;
  title: string;
  triggerAt: number;
  isEnabled: boolean;
}

export interface TaskTimeReminderV2 extends ReminderV2Base {
  kind: 'taskTime';
  relatedId: string;
  dueWithTime?: number | null;
  remindAt: number;
}

export interface TaskDeadlineReminderV2 extends ReminderV2Base {
  kind: 'taskDeadline';
  relatedId: string;
  deadlineAt: number | string;
  remindAt: number;
}

export interface DueDateAutoReminderV2 extends ReminderV2Base {
  kind: 'dueDateAuto';
  relatedId: string;
  dueDay: string;
  notificationHour: number;
}

export type ReminderV2 =
  | TaskTimeReminderV2
  | TaskDeadlineReminderV2
  | DueDateAutoReminderV2;
