# Reminder Model and Effects Audit

Status: draft  
Date: 2026-05-03  
SOP slice: Phase 0 Slice C  
Parent plan: `docs/plans/2026-05-03-phase-0-next-slices.md`  
Related ADR: `docs/decisions/2026-05-03-ticktick-personal-parity-adrs.md#adr-p0-4-extend-reminders-using-typed-reminder-variants`

## 1. Goal

Map current reminder state, worker, effects, native scheduling, and action boundaries, then define a safe migration path toward TickTick-style personal reminder parity:

- multiple reminders per task,
- end/deadline reminders,
- persistent/constant reminders,
- daily planning reminders,
- location reminders on supported mobile platforms,
- native notification actions.

## 2. Current reminder state model

### Legacy reminder model/store

Files:

- `src/app/features/reminder/reminder.model.ts`
- `src/app/features/reminder/store/reminder.reducer.ts`

Current `Reminder` model:

```ts
export interface ReminderCopy {
  id: string;
  remindAt: number;
  title: string;
  type: 'NOTE' | 'TASK';
  relatedId: string;
  recurringConfig?: RecurringConfig;
}
```

Reducer behavior:

- `ReminderState = Reminder[]`.
- Only loaded from `loadAllData`.
- No active add/update/delete actions found in this audit.

Conclusion:

- The `reminders` store is effectively legacy compatibility state.
- Active task reminders currently live on task fields, not in `ReminderState`.

### Active task reminder fields

Files:

- `src/app/features/tasks/task.model.ts`
- `src/app/features/tasks/store/task.selectors.ts`

Active fields:

- `Task.remindAt?: number` — scheduled task reminder.
- `Task.deadlineRemindAt?: number | null` — deadline reminder timestamp.
- `Task.dueWithTime?: number | null` — scheduled task time.
- `Task.dueDay?: string | null` — all-day schedule date.
- `Task.deadlineDay?: string | null`.
- `Task.deadlineWithTime?: number | null`.

Selectors:

- `selectAllTasksWithReminder`: tasks with numeric `remindAt` and not done.
- `selectAllTasksWithDeadlineReminder`: tasks with numeric `deadlineRemindAt` and not done.
- `selectUndoneTasksWithDueDayNoReminder`: mobile due-date notification source.

Conclusion:

- Existing app supports one normal task reminder plus one deadline reminder per task.
- Due-date notification on mobile is derived from `dueDay` and config, not stored per task.

## 3. Current worker/service flow

Files:

- `src/app/features/reminder/reminder.service.ts`
- `src/app/features/reminder/reminder.worker.ts`
- `src/app/features/reminder/reminder.module.ts`

Flow:

```text
selectAllTasksWithReminder + selectAllTasksWithDeadlineReminder
  -> ReminderService maps to WorkerReminder[]
  -> reminder.worker checks every 10s for past remindAt
  -> ReminderService emits TaskWithReminderData[]
  -> ReminderModule shows notification/dialog/snack
```

Worker behavior:

- Maintains in-memory list received by postMessage.
- Every 10s, emits due reminders sorted by `remindAt`.
- If oldest is a task reminder, sends all due task reminders.
- Note reminder support is legacy.

ReminderService behavior:

- Migrates legacy reminders from legacy DB to `task.remindAt` via `reScheduleTaskWithTime`.
- Maps deadline reminders with ID suffix `_deadline`.
- De-duplicates schedule-vs-deadline for the same task when both fire.
- Skips reminder dialog emissions during import.

ReminderModule behavior:

- After initial sync/data load, subscribes to `onRemindersActive$`.
- Desktop/web: shows browser/Electron notification and dialog.
- Android native: future reminders are handled by native notifications; overdue reminders still show dialog.
- Current task reminder becomes snack and is dismissed.
- Handles iOS notification actions: done, snooze 10m, snooze 1h, tap.
- Handles Android notification queues: tap, done, snooze.

## 4. Current task reminder actions and reducers

Files:

- `src/app/root-store/meta/task-shared.actions.ts`
- `src/app/root-store/meta/task-shared-meta-reducers/task-shared-scheduling.reducer.ts`
- `src/app/root-store/meta/task-shared-meta-reducers/task-shared-deadline.reducer.ts`
- `src/app/features/tasks/store/task-reminder.effects.ts`

Relevant actions:

- `scheduleTaskWithTime({ task, dueWithTime, remindAt, isMoveToBacklog })`.
- `reScheduleTaskWithTime({ task, dueWithTime, remindAt, isMoveToBacklog })`.
- `unscheduleTask({ id, isSkipToast, isLeaveInToday })`.
- `dismissReminderOnly({ id })`.
- `setDeadline({ taskId, deadlineDay, deadlineWithTime, deadlineRemindAt })`.
- `removeDeadline({ taskId })`.
- `clearDeadlineReminder({ taskId })`.
- `planTasksForToday({ taskIds, isClearScheduledTime, ... })`.

Reducer behavior:

- Scheduling with time sets `dueWithTime`, clears `dueDay`, sets `remindAt`.
- Unschedule clears `dueDay`, `dueWithTime`, `remindAt`, unless `isLeaveInToday`.
- Dismiss reminder only clears `remindAt` and preserves schedule fields.
- Planning for today clears `remindAt` and may clear `dueWithTime` depending on flags.
- Deadline reducer enforces `deadlineDay`/`deadlineWithTime` mutual exclusivity and stores/clears `deadlineRemindAt`.

Important invariant:

- Reminder updates are coupled to task schedule fields today.
- Multiple reminders cannot be represented without changing task model or adding a separate reminder entity/index.

## 5. Current side-effect boundaries

### LOCAL_ACTIONS compliance

Files:

- `src/app/features/tasks/store/task-reminder.effects.ts`
- `src/app/features/reminder/store/reminder-countdown.effects.ts`

Findings:

- `TaskReminderEffects` uses `LOCAL_ACTIONS`.
- `ReminderCountdownEffects` uses `LOCAL_ACTIONS` and also guards selector-based banner behavior with `skipWhileApplyingRemoteOps()`.
- This matches repository guidance: effects should not rerun remote sync side effects.

Caveat:

- `MobileNotificationEffects` is selector-driven and intentionally schedules native notifications for synced tasks. Its comment states this is sync-safe/idempotent.
- Any future reminder entity must preserve that idempotent native scheduling model.

### Native scheduling

Files:

- `src/app/features/mobile/store/mobile-notification.effects.ts`
- `src/app/core/platform/capacitor-reminder.service.ts`
- `src/app/core/platform/capacitor-notification.service.ts`
- `src/app/features/android/android-interface.ts`
- `src/app/features/android/android-notification-id.util.ts`
- Android native files under `android/app/src/main/java/...`

Current native behavior:

- Mobile schedules task reminders from `selectAllTasksWithReminder`.
- Mobile schedules due-date notifications for `dueDay` tasks with no `remindAt` at configured hour.
- Android uses native AlarmManager via `androidInterface.scheduleNativeReminder`.
- iOS uses Capacitor LocalNotifications.
- Notification action buttons exist for done/snooze on iOS; Android has bridge queues for tap/done/snooze.
- Native cancellation uses deterministic numeric IDs generated from string reminder IDs.

Important constraint:

- Multiple reminders require stable unique reminder IDs, not just task IDs.
- Existing IDs use task ID and `_deadline`/`_dueday` suffix patterns.

## 6. Current UI behavior

Files:

- `src/app/features/tasks/dialog-view-task-reminders/dialog-view-task-reminders.component.ts`
- `src/app/features/planner/dialog-schedule-task/`
- `src/app/features/tasks/dialog-view-task-reminders/`

Current reminder dialog supports:

- add to today,
- dismiss schedule or deadline reminder,
- dismiss reminder only,
- snooze one or all,
- plan for tomorrow,
- edit reminder,
- mark done,
- play/start task.

Deadline-specific behavior:

- Closing dialog clears deadline reminders to prevent repeated worker firing.
- Deadline date is preserved; only `deadlineRemindAt` is cleared.

Limitations:

- UI is task-centric and assumes one active schedule reminder plus optional deadline reminder.
- Multi-reminder UX will need to display individual reminder instances, not just task IDs.

## 7. Proposed typed reminder architecture

### Principle

Do not immediately revive the legacy `reminders` store as-is. First introduce a typed reminder model and projection layer that can be backed by current task fields. Migrate durable storage only after UI and selectors are proven.

### Proposed model

Recommended path:

```text
src/app/features/reminder/reminder-v2.model.ts
src/app/features/reminder/reminder-projection.util.ts
src/app/features/reminder/reminder-projection.util.spec.ts
```

Types:

```ts
export type ReminderV2Kind =
  | 'taskTime'
  | 'taskDeadline'
  | 'dueDateAuto'
  | 'dailyPlanning'
  | 'persistent'
  | 'location';

export interface ReminderV2Base {
  id: string;
  kind: ReminderV2Kind;
  relatedId: string;
  title: string;
  triggerAt?: number;
  isEnabled: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface TaskTimeReminderV2 extends ReminderV2Base {
  kind: 'taskTime';
  relatedId: string; // taskId
  dueWithTime: number;
  remindAt: number;
  offsetMs?: number;
}

export interface TaskDeadlineReminderV2 extends ReminderV2Base {
  kind: 'taskDeadline';
  relatedId: string; // taskId
  deadlineAt: number | string;
  remindAt: number;
}

export interface DueDateAutoReminderV2 extends ReminderV2Base {
  kind: 'dueDateAuto';
  relatedId: string; // taskId
  dueDay: string;
  triggerAt: number;
}

export interface DailyPlanningReminderV2 extends ReminderV2Base {
  kind: 'dailyPlanning';
  relatedId: 'dailyPlanning';
  localTime: string;
  triggerAt: number;
}

export interface PersistentReminderPolicyV2 {
  repeatEveryMs: number;
  stopWhen: 'done' | 'dismissed' | 'snoozed';
  maxRepeats?: number;
}

export interface LocationReminderV2 extends ReminderV2Base {
  kind: 'location';
  relatedId: string; // taskId
  mode: 'enter' | 'exit';
  latitude: number;
  longitude: number;
  radiusMeters: number;
}
```

### Projection first

`reminder-projection.util.ts` should map current task fields/config into reminder instances:

```text
Task.remindAt -> taskTime reminder
Task.deadlineRemindAt -> taskDeadline reminder
dueDay + config -> dueDateAuto reminder
future config -> dailyPlanning reminder
future task settings -> persistent/location reminders
```

This provides stable IDs and typed variants without changing persistence first.

### Stable ID pattern

Use deterministic string IDs before native numeric conversion:

- task time: `task:${taskId}:time:${remindAt}` or `task:${taskId}:time:primary` for legacy single reminder.
- deadline: `task:${taskId}:deadline:${deadlineRemindAt}` or `task:${taskId}:deadline:primary`.
- due-date auto: `task:${taskId}:dueday:${dueDay}`.
- daily planning: `app:daily-planning`.
- location: `task:${taskId}:location:${locationReminderId}`.

Migration constraint:

- Preserve old Android notification ID behavior during migration where possible, or explicitly cancel old IDs when switching.

## 8. Storage migration strategy

### Phase 1: Typed projection only, no durable model change

- Add `ReminderV2` types and projection util.
- Keep `Task.remindAt` and `Task.deadlineRemindAt` as source of truth.
- Adapt `ReminderService` and mobile effects only after projection tests pass.

### Phase 2: Worker consumes typed reminders

- Change worker input from `ReminderCopy[]` to `WorkerReminderV2[]` while supporting legacy shape adapter.
- Dialog receives reminder instance IDs and related task IDs.
- Keep old behavior for one reminder per task.

### Phase 3: Multiple task reminders

Options:

A. Add `task.reminders?: TaskReminderV2[]` to task model.

- Pro: syncs with task atomically.
- Con: task entity grows; location/persistent policies may complicate task model.

B. Add first-class reminder entity store.

- Pro: supports multiple reminders, daily planning, location, app-level reminders.
- Con: cross-entity sync and task deletion cleanup complexity.

Recommendation:

- Use projection-only first.
- For multiple reminders, prefer a first-class reminder entity store if daily planning/location/app-level reminders are confirmed in scope, because not all reminders belong cleanly inside a task field.

### Phase 4: Persistent and location reminders

- Persistent reminders are policy wrappers around taskTime reminders.
- Location reminders require mobile permission UX and native geofencing; keep out of the initial storage migration.

## 9. Implementation-ready first slice

Title: Add typed ReminderV2 projection over existing task reminder fields.

Scope:

- Add `src/app/features/reminder/reminder-v2.model.ts`.
- Add `src/app/features/reminder/reminder-projection.util.ts`.
- Add `src/app/features/reminder/reminder-projection.util.spec.ts`.
- Do not change ReminderService, worker, reducers, or UI yet.

Acceptance criteria:

- Projection maps `Task.remindAt` to a taskTime reminder.
- Projection maps `deadlineRemindAt` to a taskDeadline reminder.
- Projection maps due-day auto notifications from tasks + config hour.
- Projection excludes done tasks.
- Projection creates stable IDs.
- Tests cover no reminders, normal reminders, deadline reminders, due-day auto notifications, past-vs-future, done tasks, and ID stability.

Validation commands:

```bash
npm run test:file src/app/features/reminder/reminder-projection.util.spec.ts
npm run checkFile src/app/features/reminder/reminder-v2.model.ts
npm run checkFile src/app/features/reminder/reminder-projection.util.ts
npm run checkFile src/app/features/reminder/reminder-projection.util.spec.ts
```

## 10. Risks and mitigations

- Risk: duplicate native notifications during migration.
  - Mitigation: projection-only first; later cancel legacy IDs explicitly when switching native scheduler.
- Risk: remote sync replay causing notifications/dialogs.
  - Mitigation: keep store-mutating side effects on `LOCAL_ACTIONS`; keep native scheduling idempotent and selector-driven only where intended.
- Risk: worker repeatedly emits past reminders.
  - Mitigation: preserve dismiss/clear semantics; typed reminder IDs allow instance-level dismissal.
- Risk: multiple reminders break current task-centric dialog.
  - Mitigation: refactor dialog data to reminder instances before enabling multiple reminders.
- Risk: location reminders require sensitive permissions.
  - Mitigation: native-only feature with explicit permission copy and local storage policy.

## 11. Open questions

1. Should multiple reminders be stored in task model or a first-class reminder entity store?
2. Should legacy `ReminderState` be removed, kept for import compatibility, or repurposed after migration?
3. Should due-date auto notifications become explicit reminders or remain derived from config?
4. Should persistent reminders repeat via native platform scheduling or app/worker re-scheduling after each fire?
5. How should daily planning reminder be represented in backup/export/config?
6. How should notification actions identify a specific reminder instance when one task has multiple reminders?

## 10. Mobile/native deadline reminder decision update

Follow-up decision: `docs/decisions/2026-05-03-mobile-native-deadline-reminders.md`.

Summary:

- Do not enable native scheduling for `TaskDeadlineReminderV2` until native action payloads carry reminder kind/type end-to-end.
- Current native snooze/tap handling only carries task IDs and routes snooze through the normal task-time reminder path.
- Deadline snooze must update `deadlineRemindAt`, not convert the reminder into `remindAt` / `dueWithTime`.
- Next safe slice is a pure native reminder payload adapter that preserves current task-time and due-date auto contracts while defining a distinct `TASK_DEADLINE` payload shape.
