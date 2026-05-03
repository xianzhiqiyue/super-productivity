# Native Reminder Smoke Results Template

Checklist: `docs/tests/2026-05-03-native-reminder-smoke-checklist.md`  
Initiative: TickTick personal parity, mobile native reminder hardening  
Execution date: YYYY-MM-DD  
Tester: TBD

## 1. Build and environment

| Field                         | Android                          | iOS                              |
| ----------------------------- | -------------------------------- | -------------------------------- |
| App version / build SHA       | TBD                              | TBD                              |
| Device model                  | TBD                              | TBD                              |
| OS version                    | TBD                              | TBD                              |
| Install source                | local build / TestFlight / other | local build / TestFlight / other |
| Notification permission       | granted / denied / unknown       | granted / denied / unknown       |
| Exact alarm permission        | granted / denied / n/a           | n/a                              |
| Battery restrictions disabled | yes / no / n/a                   | n/a                              |
| SuperSync configured          | yes / no                         | yes / no                         |
| Notes                         | TBD                              | TBD                              |

## 2. Summary

| Platform | Cases run | Passed | Failed | Blocked | Result  |
| -------- | --------: | -----: | -----: | ------: | ------- |
| Android  |         0 |      0 |      0 |       0 | not run |
| iOS      |         0 |      0 |      0 |       0 | not run |

Release recommendation:

- [ ] Ready to keep native deadline reminders enabled.
- [ ] Not ready; rollback/gate `scheduleDeadlineNotifications$`.
- [ ] Inconclusive; rerun blocked cases.

## 3. Android case results

### A1. Task-time reminder fires and actions keep task-time semantics

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Notification body: TBD
- Action label: `Complete task` visible? yes / no / n/a
- Tap result: TBD
- Snooze 10m result: TBD
- Snooze 1h result: TBD
- `remindAt` changed only for task-time snooze: yes / no / n/a
- `deadlineRemindAt` unchanged: yes / no / n/a

Issues:

- TBD

### A2. Deadline reminder fires and actions keep deadline semantics

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Notification body shows deadline copy: yes / no / n/a
- Action label: `Complete task` visible? yes / no / n/a
- Tap clears `deadlineRemindAt`: yes / no / n/a
- Tap preserves deadline date/time: yes / no / n/a
- Snooze updates only `deadlineRemindAt`: yes / no / n/a
- `remindAt` / `dueWithTime` not introduced or changed: yes / no / n/a

Issues:

- TBD

### A3. Task-time and deadline reminders coexist on the same task

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Task-time notification fired: yes / no / n/a
- Deadline notification fired: yes / no / n/a
- Acting on task-time left deadline reminder intact: yes / no / n/a
- Acting on deadline left task-time reminder intact: yes / no / n/a
- No stale-suppression cross-cancel observed: yes / no / n/a

Issues:

- TBD

### A4. Due-date auto notification remains separate

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Due-date notification fired with due-date copy: yes / no / n/a
- Did not create/change `remindAt`: yes / no / n/a
- Did not create/change `deadlineRemindAt`: yes / no / n/a
- Reminder-only cancellations did not cancel due-date auto: yes / no / n/a

Issues:

- TBD

### A5. Android background stale suppression by exact reminder type

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Changing only task-time stale-suppressed/replaced task-time only: yes / no / n/a
- Deadline remained valid after task-time change: yes / no / n/a
- Changing only deadline stale-suppressed/replaced deadline only: yes / no / n/a
- Task-time remained valid after deadline change: yes / no / n/a
- Done/delete/archive cancelled all variants: yes / no / n/a

Issues:

- TBD

## 4. iOS case results

### I1. Task-time reminder action routing

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Notification body shows task reminder copy: yes / no / n/a
- Action label: `Complete task` visible? yes / no / n/a
- Tap/dismiss uses normal reminder cleanup: yes / no / n/a
- Snooze updates only `remindAt`: yes / no / n/a
- No deadline fields changed: yes / no / n/a

Issues:

- TBD

### I2. Deadline reminder action routing

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Notification body shows deadline reminder copy: yes / no / n/a
- Notification extras include `reminderKind: TASK_DEADLINE`: yes / no / n/a
- Action label: `Complete task` visible? yes / no / n/a
- Tap clears `deadlineRemindAt` and preserves deadline date/time: yes / no / n/a
- Snooze updates only `deadlineRemindAt`: yes / no / n/a
- `remindAt` / `dueWithTime` not introduced or changed: yes / no / n/a

Issues:

- TBD

### I3. Same-task coexistence

Result: pass / fail / blocked / not run  
Timestamp(s): TBD  
Evidence links: TBD

Observed:

- Task-time local notification fired: yes / no / n/a
- Deadline local notification fired: yes / no / n/a
- Acting on one reminder kind did not mutate the other: yes / no / n/a

Issues:

- TBD

## 5. Stop-condition review

Mark any hit stop condition:

- [ ] Deadline snooze changed `remindAt` or `dueWithTime`.
- [ ] Task-time snooze changed `deadlineRemindAt`.
- [ ] Task-time handling cancelled/suppressed a pending deadline reminder for the same task.
- [ ] Deadline handling cancelled/suppressed a pending task-time reminder for the same task.
- [ ] Due-date auto notification was cancelled by reminder-only task-time/deadline action.
- [ ] Android stale suppression collapsed `TASK_DEADLINE` and `DUE_DATE`.
- [ ] None observed.

## 6. Follow-ups

| Severity | Platform | Case | Issue | Owner | Status |
| -------- | -------- | ---- | ----- | ----- | ------ |
| TBD      | TBD      | TBD  | TBD   | TBD   | TBD    |

## 7. Final sign-off

- Android sign-off: TBD
- iOS sign-off: TBD
- Release decision: TBD
- Rollback needed: yes / no / TBD
