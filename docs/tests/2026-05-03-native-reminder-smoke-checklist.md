# Native Reminder Smoke Checklist

Date: 2026-05-03  
Initiative: TickTick personal parity, mobile native reminder hardening  
Scope: Android/iOS task-time, deadline, and due-date-auto reminder behavior after enabling native deadline scheduling.

Results template: `docs/tests/results/2026-05-03-native-reminder-smoke-results-template.md`

## 1. Purpose

Verify that native reminders preserve the three reminder identities end-to-end:

| Product reminder           | Native `reminderType` | Native `reminderKind` | ID seed                |
| -------------------------- | --------------------- | --------------------- | ---------------------- |
| Scheduled task reminder    | `TASK`                | `TASK_TIME`           | `taskId`               |
| Deadline reminder          | `TASK_DEADLINE`       | `TASK_DEADLINE`       | `taskId + '_deadline'` |
| Due-date auto notification | `DUE_DATE`            | `DUE_DATE_AUTO`       | `taskId + '_dueday'`   |

Primary risk: task-time, deadline, and due-date-auto reminders for the same task must not cancel, snooze, dismiss, or stale-suppress each other.

## 2. Preconditions

- Build installed on a physical Android device or emulator with notification permission granted.
- Build installed on an iOS device/simulator with notification permission granted.
- Device time is stable; disable aggressive battery restrictions if they prevent scheduled notifications.
- Use a clean test task title that can be recognized in notifications, e.g. `Native Reminder Smoke`.
- If testing Android background sync stale suppression, configure SuperSync credentials and use a second client to mutate the same task.

## 3. Android smoke cases

### A1. Task-time reminder fires and actions keep task-time semantics

1. Create task `Native Reminder Smoke A1`.
2. Set normal reminder `remindAt` to about 2 minutes in the future.
3. Wait until native notification appears.
4. Tap notification body.
5. Expected:
   - App opens/focuses the task.
   - Normal reminder is dismissed through `dismissReminderOnly` semantics.
   - No deadline fields are created or changed.

Repeat with Snooze 10m / Snooze 1h:

- Expected: `remindAt` changes to snoozed time; `dueWithTime` follows the existing task-time reschedule path; `deadlineRemindAt` remains unchanged/empty.

### A2. Deadline reminder fires and actions keep deadline semantics

1. Create task `Native Reminder Smoke A2`.
2. Set a deadline date/time if supported by the UI.
3. Set deadline reminder `deadlineRemindAt` to about 2 minutes in the future.
4. Wait until native notification appears.
5. Tap notification body.
6. Expected:
   - App opens/focuses the task.
   - Deadline reminder is cleared through `clearDeadlineReminder` semantics.
   - Deadline date/time remains present.
   - Normal `remindAt` / `dueWithTime` is not introduced or changed.

Repeat with Snooze 10m / Snooze 1h:

- Expected: `deadlineRemindAt` changes to snoozed time; `deadlineDay` / `deadlineWithTime` is preserved; `remindAt` / `dueWithTime` is not introduced or changed.

### A3. Task-time and deadline reminders coexist on the same task

1. Create task `Native Reminder Smoke A3`.
2. Set task-time reminder to about 2 minutes in the future.
3. Set deadline reminder to about 4 minutes in the future.
4. Wait for the first notification.
5. Snooze or tap only the first notification.
6. Wait for the second notification.
7. Expected:
   - Both notifications can fire independently.
   - Acting on task-time does not clear or reschedule `deadlineRemindAt`.
   - Acting on deadline does not clear or reschedule `remindAt`.
   - Android stale suppression does not suppress the second reminder because the first reminder was handled.

### A4. Due-date auto notification remains separate

1. Enable due-date auto notifications in reminder settings.
2. Create task `Native Reminder Smoke A4` with `dueDay` and no normal `remindAt`.
3. Set notification hour close enough for manual verification if practical.
4. Expected:
   - Notification uses due-date semantics.
   - It does not create/change `remindAt` or `deadlineRemindAt` unless the user explicitly performs a UI action that does so.
   - Cancelling task-time or deadline reminders does not cancel due-date auto notification unless the whole task is done/deleted/archived.

### A5. Android background stale suppression by exact reminder type

Requires SuperSync and a second client.

1. On Android, schedule task-time and deadline reminders on the same synced task.
2. On another client, change only the task-time reminder.
3. Expected: old Android task-time alarm is stale-suppressed or replaced; deadline alarm remains valid.
4. On another client, change only `deadlineRemindAt`.
5. Expected: old Android deadline alarm is stale-suppressed or replaced; task-time alarm remains valid.
6. Mark the task done/delete/archive it on another client.
7. Expected: all native variants for that task are cancelled/suppressed.

## 4. iOS smoke cases

### I1. Task-time reminder action routing

1. Create task `Native Reminder Smoke I1`.
2. Set normal reminder to about 2 minutes in the future.
3. Wait for local notification.
4. Use tap, snooze, and `Complete task` actions in separate runs.
5. Expected:
   - Tap/dismiss uses normal task reminder cleanup.
   - Snooze updates `remindAt` through normal task-time path.
   - No deadline fields are changed.

### I2. Deadline reminder action routing

1. Create task `Native Reminder Smoke I2`.
2. Set deadline reminder to about 2 minutes in the future.
3. Wait for local notification.
4. Use tap, snooze, and `Complete task` in separate runs.
5. Expected:
   - Notification extras include `reminderKind: TASK_DEADLINE`.
   - Tap cleanup clears `deadlineRemindAt` without removing deadline date/time.
   - Snooze updates `deadlineRemindAt` without introducing/changing `remindAt` / `dueWithTime`.

### I3. Same-task coexistence

1. Create task `Native Reminder Smoke I3`.
2. Set both normal task reminder and deadline reminder with different trigger times.
3. Expected:
   - Both local notifications can be scheduled independently.
   - Acting on one reminder kind does not mutate the other reminder kind.

## 5. Pass/fail evidence to capture

For each platform, record:

- App version/build identifier.
- Device/OS version.
- Notification permission state.
- Exact case IDs executed.
- Pass/fail result and timestamp.
- Screenshots or screen recording for at least same-task coexistence.
- Screenshot evidence should show the native `Complete task` action label where available.
- Any console/native logs for failure cases.

## 6. Stop conditions

Do not mark native deadline reminders release-ready if any of these occur:

- Deadline snooze changes `remindAt` or `dueWithTime`.
- Task-time snooze changes `deadlineRemindAt`.
- Task-time handling cancels/suppresses a pending deadline reminder for the same task.
- Deadline handling cancels/suppresses a pending task-time reminder for the same task.
- Due-date auto notifications are cancelled by reminder-only task-time/deadline actions.
- Android stale suppression collapses `TASK_DEADLINE` and `DUE_DATE`.

## 7. Rollback if smoke fails

- Disable deadline native scheduling in `MobileNotificationEffects` by removing or gating `scheduleDeadlineNotifications$`.
- Keep in-app deadline reminder dialog/worker behavior unchanged.
- Preserve `reminderKind` action handling and native payload identity work, since those are compatibility foundations.
