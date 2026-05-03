# Mobile Native Deadline Reminders Decision

Status: proposed / implementation gated  
Date: 2026-05-03  
Initiative: TickTick personal parity, Reminder/Native notification slice

## 1. Decision

Do **not** enable mobile/native scheduling for `TaskDeadlineReminderV2` yet.

Deadline reminders should be scheduled natively only after the notification action bridge can preserve and handle reminder kind/type end-to-end.

Required before enabling native deadline reminders:

1. Native notification extra payload must distinguish at least:
   - task time reminder,
   - deadline reminder,
   - due-date auto notification.
2. Tap/snooze/done queues must include reminder type/kind, not only `taskId` / `relatedId`.
3. Frontend action handlers must branch by reminder kind:
   - task time snooze -> `reScheduleTaskWithTime` / `remindAt` path;
   - deadline snooze -> `setDeadline({ deadlineRemindAt })` while preserving `deadlineDay` / `deadlineWithTime`;
   - deadline tap/dismiss -> clear or preserve `deadlineRemindAt` according to existing dialog semantics;
   - due-date auto should not accidentally create or mutate task reminders unless explicitly chosen.
4. Android stale-suppression logic must distinguish deadline reminders from due-date auto notifications instead of collapsing both into the existing boolean `isDueDate` concept.

## 2. Current evidence

Current mobile/native scheduling is in:

- `src/app/features/mobile/store/mobile-notification.effects.ts`
- `src/app/core/platform/capacitor-reminder.service.ts`
- Android bridge files under `android/app/src/main/java/com/superproductivity/superproductivity/`

Current frontend mobile scheduling behavior:

- task-time reminders are projected through `buildReminderProjection()` and scheduled as `reminderType: 'TASK'` with IDs from `generateNotificationId(taskId)`;
- due-date auto notifications are projected through `buildReminderProjection()` and scheduled as `reminderType: 'DUE_DATE'` with IDs from `generateNotificationId(taskId + '_dueday')`;
- `TaskDeadlineReminderV2` is projected by `buildReminderProjection()` but intentionally not consumed by `MobileNotificationEffects`.

Current Android/native action behavior:

- notification action queues only task IDs / related IDs for done, snooze, and tap;
- Android snooze queues `{ taskId, newRemindAt }` and frontend handles it by dispatching `reScheduleTaskWithTime(...)`;
- iOS snooze similarly dispatches `reScheduleTaskWithTime(...)` using `relatedId`;
- tap handling dispatches `dismissReminderOnly({ id: taskId })`, which targets normal task reminder state, not deadline reminder state.

Current deadline reminder semantics:

- worker/dialog path supports deadline reminders via `Task.deadlineRemindAt`;
- worker compatibility ID is `<taskId>_deadline`;
- dialog cleanup clears `deadlineRemindAt` while preserving deadline date fields;
- snoozing a deadline reminder should update `deadlineRemindAt`, not convert it into a scheduled task reminder.

## 3. Why not enable immediately

Naively adding deadline reminders to `MobileNotificationEffects` would schedule native alarms, but native actions would be semantically wrong:

- Snooze would call the normal scheduled-task path and mutate `remindAt` / `dueWithTime` instead of `deadlineRemindAt`.
- Tap/dismiss would clear normal `remindAt` and could leave `deadlineRemindAt` armed.
- Android stale checks currently use a boolean due-date distinction; deadline and due-date auto need separate identities to avoid suppressing or preserving the wrong alarm.
- Notification text currently only distinguishes `TASK` and `DUE_DATE`; deadline should have its own user-facing copy.

## 4. Target architecture

Introduce a native reminder identity contract before scheduling deadline reminders:

```ts
type NativeReminderKind = 'TASK_TIME' | 'TASK_DEADLINE' | 'DUE_DATE_AUTO';

interface NativeReminderPayload {
  notificationId: number;
  reminderId: string;
  relatedId: string;
  reminderKind: NativeReminderKind;
  title: string;
  triggerAtMs: number;
}
```

Compatibility mapping:

| ReminderV2 kind | Native kind     | Suggested reminderId | Numeric ID seed     |
| --------------- | --------------- | -------------------- | ------------------- |
| `taskTime`      | `TASK_TIME`     | task id              | task id             |
| `taskDeadline`  | `TASK_DEADLINE` | `<taskId>_deadline`  | `<taskId>_deadline` |
| `dueDateAuto`   | `DUE_DATE_AUTO` | `<taskId>_dueday`    | `<taskId>_dueday`   |

## 5. Implementation plan

### Slice A: pure native reminder payload adapter

Add a pure utility that maps `ReminderV2` to native scheduling payloads without changing runtime scheduling.

Acceptance:

- `taskTime` preserves current native contract.
- `dueDateAuto` preserves current native contract.
- `taskDeadline` maps to a distinct payload with `<taskId>_deadline` identity.
- No `MobileNotificationEffects` behavior change.

### Slice B: native action bridge type propagation

Extend Android/iOS payload and queues so action events include `reminderKind`.

Acceptance:

- Existing task-time and due-date auto actions remain compatible.
- Deadline actions can be routed separately.

### Slice C: frontend action handling

Update reminder action handlers to branch by `reminderKind`.

Acceptance:

- Deadline snooze updates `deadlineRemindAt` through `setDeadline` and preserves deadline date/time.
- Deadline tap/dismiss follows existing deadline reminder cleanup semantics.
- Task-time behavior remains unchanged.

### Slice D: enable native deadline scheduling

Only after A-C are verified, wire `TaskDeadlineReminderV2` scheduling into `MobileNotificationEffects`.

Acceptance:

- Future deadline reminders schedule on native platforms.
- Removing/changing a deadline reminder cancels the old native alarm.
- Past deadline reminders are skipped like task-time reminders.

## 6. Test plan

Unit:

- pure payload adapter for all `ReminderV2` kinds;
- action handler branch tests for task-time vs deadline snooze/tap/done;
- Android stale-check mapping tests if Kotlin test surface is available.

Manual/native smoke:

- Android: schedule a task reminder and a deadline reminder for same task at different times; verify both fire and actions affect the intended reminder field.
- Android: snooze deadline reminder; verify `deadlineRemindAt` changes and `remindAt` / `dueWithTime` are not introduced.
- iOS: same tap/done/snooze checks through LocalNotifications actions.

## 7. Rollback

Keep the current behavior until all gated slices pass:

- `MobileNotificationEffects` schedules task-time and due-date auto notifications only.
- Deadline reminders continue to work through the in-app worker/dialog path when the app is open.

## 8. Slice A implementation checkpoint

Status: implemented as pure adapter; runtime scheduling unchanged.

Implemented files:

- `src/app/features/reminder/native-reminder-payload.util.ts`
- `src/app/features/reminder/native-reminder-payload.util.spec.ts`

Adapter contract:

| ReminderV2 kind | `reminderKind`  | `reminderType`  | current/native ID behavior                                                                        |
| --------------- | --------------- | --------------- | ------------------------------------------------------------------------------------------------- |
| `taskTime`      | `TASK_TIME`     | `TASK`          | preserves `generateNotificationId(taskId)`, `reminderId: taskId`                                  |
| `dueDateAuto`   | `DUE_DATE_AUTO` | `DUE_DATE`      | preserves `generateNotificationId(taskId + '_dueday')`, `reminderId: taskId`                      |
| `taskDeadline`  | `TASK_DEADLINE` | `TASK_DEADLINE` | defines future `generateNotificationId(taskId + '_deadline')`, `reminderId: taskId + '_deadline'` |

Notes:

- The due-date auto payload intentionally preserves the current `reminderId: taskId` contract until native queues carry `reminderKind` end-to-end.
- `taskDeadline` payload is defined but not consumed by `MobileNotificationEffects` yet.

## 9. Existing scheduling adapter wiring checkpoint

Status: implemented; behavior preserved.

`MobileNotificationEffects` now uses the pure native payload adapter for the two already-enabled native reminder kinds:

- task-time reminders through `taskTimeReminderToNativePayload()`;
- due-date auto notifications through `dueDateAutoReminderToNativePayload()`.

This does not enable native deadline reminders. The deadline path remains blocked until native action payloads/queues carry `reminderKind` and frontend action handling branches by kind.

## 10. Native action payload queue checkpoint

Status: implemented; frontend remains backward-compatible with old queue shapes.

Implemented changes:

- Android done/tap/snooze queues now store reminder action payloads with `taskId` and `reminderKind`.
- Android snooze queue also keeps `newRemindAt`.
- Notification tap intents include `REMINDER_TYPE`, which is mapped to `reminderKind` before persistence/push delivery.
- TypeScript Android bridge parses both old queue shapes (plain task ID / array of task IDs) and new typed event objects.
- `ReminderModule` currently ignores `reminderKind` after extracting `taskId`; deadline-specific behavior remains gated for the next slice.

Native reminder kind mapping:

| native `reminderType` | queued `reminderKind` |
| --------------------- | --------------------- |
| `TASK`                | `TASK_TIME`           |
| `TASK_DEADLINE`       | `TASK_DEADLINE`       |
| `DUE_DATE`            | `DUE_DATE_AUTO`       |

Remaining gate before enabling native deadline scheduling:

- frontend action handlers must branch by `reminderKind`, especially snooze/tap handling for `TASK_DEADLINE`.

## 11. Frontend action handling checkpoint

Status: implemented for existing Android/iOS action paths; native deadline scheduling remains disabled.

Implemented changes:

- Added `src/app/features/reminder/reminder-action.util.ts` to keep reminder action branching pure and testable.
- Android tap/snooze events now pass `reminderKind` into `ReminderModule` handlers.
- iOS notification actions read `extra.reminderKind` when present and fall back from legacy `reminderType`.
- Task-time and due-date-auto tap/snooze behavior remains on the existing task reminder path.
- Deadline tap cleanup dispatches `clearDeadlineReminder({ taskId })`.
- Deadline snooze dispatches `setDeadline({ taskId, deadlineDay/deadlineWithTime, deadlineRemindAt })`, preserving the existing deadline date/time field and not mutating `remindAt` or `dueWithTime`.

Validation evidence:

- `npm run checkFile src/app/features/reminder/reminder-action.util.ts` passed.
- `npm run checkFile src/app/features/reminder/reminder-action.util.spec.ts` passed.
- `npm run checkFile src/app/features/reminder/reminder.module.ts` passed.
- `npm run test:file src/app/features/reminder/reminder-action.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Remaining gate before enabling native deadline scheduling:

- Update native stale-suppression/cancel semantics so `TASK_DEADLINE` is not collapsed into task-time or due-date-auto behavior.

## 12. Native stale suppression/cancel checkpoint

Status: implemented for Android SuperSync background reminder management; native deadline scheduling remains disabled until the frontend scheduler wire-up is added.

Implemented changes:

- Replaced the background sync reminder identity from `(taskId, isDueDate)` to explicit `(taskId, reminderType)` via `ReminderKey`.
- Added native identity support for three variants:
  - `TASK` -> task-time reminder, native ID seed `taskId`;
  - `DUE_DATE` -> due-date auto notification, native ID seed `taskId + '_dueday'`;
  - `TASK_DEADLINE` -> deadline reminder, native ID seed `taskId + '_deadline'`.
- Split cancellation semantics:
  - task-wide cancellation still cancels all reminder variants for delete/done/archive-style changes;
  - reminder-only cancellation now targets `TASK` or `TASK_DEADLINE` specifically.
- Updated SuperSync reminder extraction so `deadlineRemindAt` schedules `TASK_DEADLINE`, not `DUE_DATE`.
- Updated stale suppression in `ReminderAlarmReceiver` to compare exact `reminderType`, preventing task-time, deadline, and due-date-auto alarms from suppressing each other.
- Updated `SyncReminderWorker` to cancel both task-wide and exact reminder-key changes.

Validation evidence:

- `git diff --check` passed for the modified Android files.
- `cd android && ./gradlew :app:compileDebugKotlin` could not run because `JAVA_HOME` is unset and no `java` binary is available in PATH.

Remaining gate before enabling native deadline scheduling:

- Wire `TaskDeadlineReminderV2` into `MobileNotificationEffects` native scheduling/cancellation and run the existing TypeScript per-file checks plus available bundle tests.

## 13. Native deadline scheduling checkpoint

Status: implemented for frontend mobile scheduling/cancellation.

Implemented changes:

- `MobileNotificationEffects` now schedules `TaskDeadlineReminderV2` through the native reminder payload adapter.
- Deadline native notifications use the `TASK_DEADLINE` native identity and `taskId + '_deadline'` notification ID seed.
- Deadline reminder cancellation is tracked separately from task-time and due-date auto notifications.
- Past deadline reminders are skipped like existing task-time/due-date notification scheduling.
- `CapacitorReminderService` now carries optional `reminderKind` into iOS/Capacitor notification extras so iOS action handling can branch by kind.
- Non-native effects remain disabled, including the new deadline scheduling effect.

Validation evidence:

- `npm run checkFile src/app/features/mobile/store/mobile-notification.effects.ts` passed.
- `npm run checkFile src/app/features/mobile/store/mobile-notification.effects.spec.ts` passed.
- `npm run checkFile src/app/core/platform/capacitor-reminder.service.ts` passed.
- `npm run test:file src/app/features/mobile/store/mobile-notification.effects.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Remaining release-hardening work:

- Manual smoke checklist created: `docs/tests/2026-05-03-native-reminder-smoke-checklist.md`.
- Execute the Android/iOS smoke checklist on devices.
- Verify Android compile in an environment with `JAVA_HOME` and a Java binary.

## 14. Native reminder smoke checklist checkpoint

Status: checklist created; execution requires Android/iOS runtime devices.

Artifact:

- `docs/tests/2026-05-03-native-reminder-smoke-checklist.md`

Coverage:

- Android task-time tap/snooze semantics.
- Android deadline tap/snooze semantics.
- Android same-task task-time + deadline coexistence.
- Android due-date-auto separation.
- Android SuperSync stale suppression by exact `reminderType`.
- iOS task-time and deadline action routing via notification extras.
- Stop conditions and rollback path if smoke fails.

Remaining release-hardening work:

- Execute checklist on Android/iOS devices.
- Verify Android Kotlin compile in a Java-enabled environment.

## 15. Native reminder copy checkpoint

Status: implemented for iOS/Capacitor notification bodies.

Implemented changes:

- Added `buildReminderNotificationBody(reminderType, title)` in `CapacitorReminderService`.
- iOS/Capacitor notifications now use reminder-type-specific body copy:
  - `TASK` -> `Task reminder: <title>`;
  - `TASK_DEADLINE` -> `Deadline reminder: <title>`;
  - `DUE_DATE` -> `Due date reminder: <title>`.
- Existing Android copy already distinguishes these types in `ReminderNotificationHelper`.
- Spec coverage verifies the copy helper and that scheduled iOS deadline notifications include both deadline body copy and deadline extras.

Validation evidence:

- `npm run checkFile src/app/core/platform/capacitor-reminder.service.ts` passed.
- `npm run checkFile src/app/core/platform/capacitor-reminder.service.spec.ts` passed.
- `npm run test:file src/app/core/platform/capacitor-reminder.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Remaining release-hardening work:

- Execute native smoke checklist on Android/iOS devices.
- Verify Android Kotlin compile in a Java-enabled environment.

## 16. Native reminder action label checkpoint

Status: implemented; action behavior unchanged.

Decision:

- Native reminder `DONE` action means **complete the task**, including when the notification is a deadline reminder.
- It does not mean “clear only this deadline reminder”; tap/dismiss and snooze paths handle reminder-specific cleanup/snooze semantics.

Implemented changes:

- iOS/Capacitor reminder action label changed from `Done` to `Complete task` via `REMINDER_ACTION_LABEL`.
- Android native reminder action label changed from `Done` to `Complete task` in `ReminderNotificationHelper`.
- Snooze labels remain `Snooze 10m` and `Snooze 1h`.
- Action IDs and behavior remain unchanged, preserving existing action routing compatibility.

Validation evidence:

- `npm run checkFile src/app/core/platform/capacitor-notification.service.ts` passed.
- `npm run checkFile src/app/core/platform/capacitor-notification.service.spec.ts` passed.
- `git diff --check` passed for the Android reminder notification helper and edited TS files.
- `npm run test:file src/app/core/platform/capacitor-notification.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Remaining release-hardening work:

- Execute native smoke checklist on Android/iOS devices and include the `Complete task` label in screenshot evidence.
- Verify Android Kotlin compile in a Java-enabled environment.

## 17. Native smoke evidence template checkpoint

Status: results template created; execution still requires Android/iOS runtime devices.

Artifact:

- `docs/tests/results/2026-05-03-native-reminder-smoke-results-template.md`

Purpose:

- Capture build/device/permission context.
- Record pass/fail/blocked state per Android/iOS smoke case.
- Capture evidence links, stop-condition review, follow-ups, and final sign-off.

Remaining release-hardening work:

- Execute the checklist using this results template on Android/iOS devices.
- Verify Android Kotlin compile in a Java-enabled environment.
