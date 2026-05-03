import { generateNotificationId } from '../android/android-notification-id.util';
import {
  dueDateAutoReminderToNativePayload,
  nativeReminderIdForDueDateAuto,
  nativeReminderIdForTaskDeadline,
  nativeNotificationIdForDueDateAuto,
  nativeNotificationIdForTaskDeadline,
  nativeNotificationIdForTaskTime,
  reminderV2ToNativeReminderPayload,
  taskDeadlineReminderToNativePayload,
  taskTimeReminderToNativePayload,
} from './native-reminder-payload.util';
import {
  DueDateAutoReminderV2,
  TaskDeadlineReminderV2,
  TaskTimeReminderV2,
} from './reminder-v2.model';

const at = (day: string, hour: number): number =>
  new Date(`${day}T${String(hour).padStart(2, '0')}:00:00`).getTime();

describe('native reminder payload adapter', () => {
  it('preserves current task-time native notification contract', () => {
    const reminder: TaskTimeReminderV2 = {
      id: 'task:task-1:time:primary',
      kind: 'taskTime',
      relatedId: 'task-1',
      title: 'Timed task',
      triggerAt: at('2026-05-03', 9),
      dueWithTime: at('2026-05-03', 10),
      remindAt: at('2026-05-03', 9),
      isEnabled: true,
    };

    expect(taskTimeReminderToNativePayload(reminder)).toEqual({
      notificationId: generateNotificationId('task-1'),
      reminderId: 'task-1',
      relatedId: 'task-1',
      title: 'Timed task',
      reminderType: 'TASK',
      reminderKind: 'TASK_TIME',
      triggerAtMs: at('2026-05-03', 9),
    });
  });

  it('preserves current due-date auto native notification contract', () => {
    const reminder: DueDateAutoReminderV2 = {
      id: 'task:task-1:dueday:2026-05-03',
      kind: 'dueDateAuto',
      relatedId: 'task-1',
      title: 'Due day task',
      triggerAt: at('2026-05-03', 9),
      dueDay: '2026-05-03',
      notificationHour: 9,
      isEnabled: true,
    };

    expect(dueDateAutoReminderToNativePayload(reminder)).toEqual({
      notificationId: generateNotificationId('task-1_dueday'),
      reminderId: 'task-1',
      relatedId: 'task-1',
      title: 'Due day task',
      reminderType: 'DUE_DATE',
      reminderKind: 'DUE_DATE_AUTO',
      triggerAtMs: at('2026-05-03', 9),
    });
  });

  it('defines a distinct native payload for deadline reminders without scheduling it', () => {
    const reminder: TaskDeadlineReminderV2 = {
      id: 'task:task-1:deadline:primary',
      kind: 'taskDeadline',
      relatedId: 'task-1',
      title: 'Deadline task',
      triggerAt: at('2026-05-03', 16),
      deadlineAt: at('2026-05-03', 17),
      remindAt: at('2026-05-03', 16),
      isEnabled: true,
    };

    expect(taskDeadlineReminderToNativePayload(reminder)).toEqual({
      notificationId: generateNotificationId('task-1_deadline'),
      reminderId: 'task-1_deadline',
      relatedId: 'task-1',
      title: 'Deadline task',
      reminderType: 'TASK_DEADLINE',
      reminderKind: 'TASK_DEADLINE',
      triggerAtMs: at('2026-05-03', 16),
    });
  });

  it('dispatches every current ReminderV2 kind through the generic adapter', () => {
    const reminders = [
      {
        id: 'task:time:time:primary',
        kind: 'taskTime',
        relatedId: 'time',
        title: 'Time',
        triggerAt: at('2026-05-03', 9),
        remindAt: at('2026-05-03', 9),
        isEnabled: true,
      } as TaskTimeReminderV2,
      {
        id: 'task:deadline:deadline:primary',
        kind: 'taskDeadline',
        relatedId: 'deadline',
        title: 'Deadline',
        triggerAt: at('2026-05-03', 8),
        deadlineAt: '2026-05-03',
        remindAt: at('2026-05-03', 8),
        isEnabled: true,
      } as TaskDeadlineReminderV2,
      {
        id: 'task:dueday:dueday:2026-05-03',
        kind: 'dueDateAuto',
        relatedId: 'dueday',
        title: 'Due day',
        triggerAt: at('2026-05-03', 9),
        dueDay: '2026-05-03',
        notificationHour: 9,
        isEnabled: true,
      } as DueDateAutoReminderV2,
    ];

    expect(
      reminders.map(reminderV2ToNativeReminderPayload).map((p) => p.reminderKind),
    ).toEqual(['TASK_TIME', 'TASK_DEADLINE', 'DUE_DATE_AUTO']);
  });

  it('exposes stable native identity suffixes', () => {
    expect(nativeReminderIdForTaskDeadline('task-1')).toBe('task-1_deadline');
    expect(nativeReminderIdForDueDateAuto('task-1')).toBe('task-1_dueday');
    expect(nativeNotificationIdForTaskTime('task-1')).toBe(
      generateNotificationId('task-1'),
    );
    expect(nativeNotificationIdForTaskDeadline('task-1')).toBe(
      generateNotificationId('task-1_deadline'),
    );
    expect(nativeNotificationIdForDueDateAuto('task-1')).toBe(
      generateNotificationId('task-1_dueday'),
    );
  });
});
