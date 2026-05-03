# Schedule Projection API Audit

Status: draft  
Date: 2026-05-03  
SOP slice: Phase 0 Slice A  
Parent plan: `docs/plans/2026-05-03-phase-0-next-slices.md`  
Related ADR: `docs/decisions/2026-05-03-ticktick-personal-parity-adrs.md#adr-p0-2-use-a-shared-schedule-projection-layer`

## 1. Goal

Define where and how to introduce a shared schedule projection layer that can support Calendar parity, Timeline/light-Gantt, Countdown, Habits, Widgets, and Reminder planning without duplicating date/time logic.

## 2. Evidence inspected

### Task schedule fields

File: `src/app/features/tasks/task.model.ts`

Relevant fields:

- `dueWithTime?: number | null` — scheduled timestamp with specific time.
- `dueDay?: string | null` — scheduled all-day date string, `YYYY-MM-DD`.
- `hasPlannedTime?: boolean`.
- `deadlineDay?: string | null`.
- `deadlineWithTime?: number | null`.
- `deadlineRemindAt?: number | null`.
- `reminderId?: string | null`.
- `remindAt?: number`.
- `repeatCfgId?: string`.

Important invariant:

- `dueWithTime` and `dueDay` are mutually exclusive for new data.
- Reads must check `dueWithTime` first and only fall back to `dueDay` when no `dueWithTime` exists.
- Deadline fields follow the same pattern.

Existing architecture record:

- `ARCHITECTURE-DECISIONS.md` decision 1: dueDay/dueWithTime mutual exclusivity.
- `ARCHITECTURE-DECISIONS.md` decision 2: TODAY_TAG virtual membership.

### Date/logical-day service

Files:

- `src/app/core/date/date.service.ts`
- `src/app/util/is-today.util.ts`
- `src/app/root-store/app-state/app-state.selectors.ts`

Relevant behavior:

- `DateService` owns `startOfNextDayDiff` and exposes `getStartOfNextDayDiffMs()`.
- `DateService.todayStr()` applies the offset only when no date argument is provided.
- Pure selectors/reducers use `todayStr` and `startOfNextDayDiffMs` from app state.
- `isTodayWithOffset(date, todayStr, startOfNextDayDiffMs)` converts timestamp to logical day.

Constraint for projection API:

- Projection functions must accept `todayStr` and `startOfNextDayDiffMs` explicitly when used in selectors/tests.
- Service wrappers may inject `DateService`, but pure projection utilities must not.

### Planner projection

Files:

- `src/app/features/planner/store/planner.selectors.ts`
- `src/app/features/planner/planner.model.ts`

Current planner shape:

- `PlannerDay` groups:
  - `tasks`: normal planned day tasks.
  - `deadlineTasks`: deadline-only tasks.
  - `noStartTimeRepeatProjections`.
  - `allDayEvents`.
  - `scheduledIItems`: timed repeat projections, calendar events, scheduled tasks.
- `ScheduleItemType` currently supports:
  - `Task`,
  - `CalEvent`,
  - `RepeatProjection`.

Important current helpers inside `planner.selectors.ts`:

- `getAllRepeatableTasksForDay()` uses `selectTaskRepeatCfgsForExactDay.projector()`.
- `getScheduledTaskItems()` maps `TaskWithDueTime` to start/end using `timeEstimate - timeSpent`.
- `getIcalEventsForDay()` maps external events into timed/all-day groups.
- `groupDeadlineTasksByDay()` groups undone deadlines with offset-aware `deadlineWithTime` handling.

Observation:

- Planner already contains a partial schedule projection model, but logic is private inside selectors and not reusable by Schedule/Timeline/Widgets.

### Schedule projection

Files:

- `src/app/features/schedule/schedule.service.ts`
- `src/app/features/schedule/schedule.model.ts`
- `src/app/features/schedule/map-schedule-data/map-to-schedule-days.ts`
- `src/app/features/schedule/map-schedule-data/create-schedule-days.ts`
- `src/app/features/schedule/map-schedule-data/create-blocked-blocks-by-day-map.ts`
- `src/app/features/schedule/map-schedule-data/create-view-entries-for-day.ts`
- `src/app/features/schedule/map-schedule-data/create-schedule-view-entries-for-normal-tasks.ts`

Current schedule shape:

- `ScheduleDay`: day-level rendering model.
- `SVE`: schedule view entry union for tasks, split tasks, repeat projections, calendar events, workday/lunch blocks.
- `BlockedBlock`: occupied time blocks from scheduled tasks, scheduled repeat projections, calendar events, workday/lunch config.

Current `ScheduleService` dependencies:

- `selectTimelineTasks` from `work-context.selectors.ts`.
- `selectTaskRepeatCfgsWithAndWithoutStartTime`.
- `selectTimelineConfig`.
- `selectPlannerDayMap`.
- `CalendarIntegrationService.calendarEvents$`.
- `TaskService.currentTaskId()`.

Current flow:

```text
Store selectors + CalendarIntegrationService
  -> ScheduleService.buildScheduleDays()
  -> mapToScheduleDays()
  -> createBlockedBlocksByDayMap()
  -> createScheduleDays()
  -> ScheduleDay/SVE render model
```

Observation:

- Schedule has a stronger day-layout algorithm than Planner, but its output is rendering-specific and not a generic reusable projection.
- Schedule currently pulls data from multiple selectors and service observables directly.

### Repeat projection

Files:

- `src/app/features/task-repeat-cfg/store/task-repeat-cfg.selectors.ts`
- `src/app/features/task-repeat-cfg/task-repeat-cfg.model.ts`

Relevant fields:

- `startTime?: string`.
- `defaultEstimate?: number`.
- `startDate?: string`.
- `repeatCycle`, `repeatEvery`, weekday flags.
- `deletedInstanceDates?: string[]`.
- `skipOverdue?: boolean`.
- `isPaused`.

Current selector:

- `selectTaskRepeatCfgsForExactDay.projector(taskRepeatCfgs, { dayDate })` returns repeat configs whose calculated due date matches a day.
- It skips paused configs, already-created/future-created instances, and deleted instance dates.

Observation:

- Repeat expansion is already reusable as a selector projector.
- Shared projection should call the same selector/projector rather than reimplement repeat math.

### Calendar integration

Files:

- `src/app/features/calendar-integration/calendar-integration.service.ts`
- `src/app/features/calendar-integration/calendar-integration.model.ts`
- `src/app/features/schedule/schedule.model.ts`

Current model:

- `CalendarIntegrationEvent`: id, provider id, title, description, `start`, `duration`, `isAllDay`, URL, provider key, optional `dueWithTime`.
- `ScheduleCalendarMapEntry`: `{ items: ScheduleFromCalendarEvent[] }`.
- `CalendarIntegrationService.calendarEvents$` emits provider-grouped schedule entries.
- Events matching task-created calendar event IDs, skipped IDs, or hidden IDs are filtered out.

Observation:

- Calendar events are already normalized enough for a shared projection input.
- Provider grouping is preserved only as map-entry grouping; projection should preserve source/provider metadata for visual distinction.

### Work context / Today / Timeline selectors

Files:

- `src/app/features/work-context/store/work-context.selectors.ts`
- `src/app/features/tasks/store/task.selectors.ts`

Current flow:

- `selectTodayTaskIds` implements virtual TODAY_TAG membership using `dueWithTime` first, then `dueDay`.
- `selectTimelineTasks` returns:
  - `planned`: all undone tasks with `dueWithTime`,
  - `unPlanned`: today tasks without `dueWithTime`, with subtasks mapped.
- Task selectors expose helpers such as:
  - `selectTasksDueForDay`,
  - `selectTasksDueAndOverdueForDay`,
  - `selectTasksWithDueTimeForRange`,
  - `selectAllTasksWithDueTime`,
  - `selectAllUndoneTasksWithDeadlineSorted`.

Observation:

- Today membership and timeline planning already encode important scheduling semantics.
- Shared projection must not replace the TODAY_TAG ordering invariant; it should consume Today/planner order where relevant.

## 3. Current duplication/problem statement

The codebase has at least two overlapping projection models:

1. Planner projection:
   - `PlannerDay`, `ScheduleItem`, deadline grouping, repeat projection, calendar event grouping.
2. Schedule projection/rendering:
   - `ScheduleDay`, `SVE`, `BlockedBlock`, workday/lunch layout, split entries.

The overlap is manageable today but will become risky when adding:

- Timeline/light-Gantt.
- Countdown.
- Habit due/check-in projection.
- Widgets.
- Richer reminder planning.
- More Calendar views.

Main risk:

- Each new feature could reimplement due-day, due-with-time, repeat, all-day event, deadline, and logical-day logic differently.

## 4. Proposed API location

Recommended path:

```text
src/app/features/schedule/schedule-projection/
  schedule-projection.model.ts
  schedule-projection.util.ts
  schedule-projection.service.ts
  schedule-projection.selectors.ts
  schedule-projection.util.spec.ts
```

Why under `features/schedule/`:

- Schedule already owns the richest time layout algorithms.
- Planner already imports schedule models.
- Future Timeline/Countdown/Widgets can import a generic projection model from schedule without taking a dependency on planner UI.

Alternative rejected for now:

- `src/app/core/schedule/`: too broad before the API stabilizes.
- `src/app/features/planner/`: planner-specific and would make Schedule/Timeline depend on Planner.
- New top-level `features/calendar/`: current calendar integration already exists and is source/provider-specific, not generic projection.

## 5. Proposed API model

### Core types

```ts
export type ScheduleProjectionItemKind =
  | 'task'
  | 'repeatProjection'
  | 'calendarEvent'
  | 'deadline'
  | 'habit'
  | 'countdown';

export type ScheduleProjectionTimeKind = 'timed' | 'allDay' | 'floating';

export interface ScheduleProjectionRange {
  dayDates: string[];
  start: number;
  end: number;
  todayStr: string;
  startOfNextDayDiffMs: number;
}

export interface ScheduleProjectionItemBase {
  id: string;
  kind: ScheduleProjectionItemKind;
  timeKind: ScheduleProjectionTimeKind;
  sourceId: string;
  day: string;
  title: string;
  start?: number;
  end?: number;
  duration?: number;
  color?: string;
  icon?: string;
  isDone?: boolean;
  isMutable: boolean;
  source: unknown;
}

export interface ScheduleProjectionDay {
  dayDate: string;
  timed: ScheduleProjectionItemBase[];
  allDay: ScheduleProjectionItemBase[];
  floating: ScheduleProjectionItemBase[];
  deadlines: ScheduleProjectionItemBase[];
}
```

Notes:

- `timed`: has `start` and `end`.
- `allDay`: belongs to a logical day but has no time slot.
- `floating`: relevant to a day/order but not scheduled to a time, e.g. Today tasks or unscheduled repeat projections.
- `deadline`: separated so views can decide whether to display as all-day badge, timeline marker, or deadline lane.

### Input type

```ts
export interface BuildScheduleProjectionParams {
  dayDates: string[];
  todayStr: string;
  startOfNextDayDiffMs: number;
  tasks: Task[];
  plannerDayMap: PlannerDayMap;
  repeatCfgs: TaskRepeatCfg[];
  calendarEntries: ScheduleCalendarMapEntry[];
  options?: {
    includeDone?: boolean;
    includeDeadlines?: boolean;
    includeFloatingTodayTasks?: boolean;
    includeAllDayCalendarEvents?: boolean;
  };
}
```

Future additions:

- `habits?: HabitDefinition[]`.
- `habitLogs?: HabitLog[]`.
- `countdowns?: Countdown[]`.

### Public functions

```ts
export const buildScheduleProjection = (
  params: BuildScheduleProjectionParams,
): ScheduleProjectionDay[] => { ... };

export const getProjectionDayForTimestamp = (
  ts: number,
  startOfNextDayDiffMs: number,
): string => getDbDateStr(new Date(ts - startOfNextDayDiffMs));

export const taskToProjectionItems = (...): ScheduleProjectionItemBase[];
export const repeatCfgToProjectionItems = (...): ScheduleProjectionItemBase[];
export const calendarEntryToProjectionItems = (...): ScheduleProjectionItemBase[];
export const deadlineToProjectionItem = (...): ScheduleProjectionItemBase | null;
```

### Service wrapper

`ScheduleProjectionService` should be thin:

- Inject Store, CalendarIntegrationService, DateService if needed.
- Provide signal/observable helpers for UI components.
- Delegate deterministic logic to pure utility functions.

## 6. Migration strategy

### Step 1: Add pure projection without replacing existing views

- Add model/util/spec files.
- Reuse existing helpers:
  - `selectTaskRepeatCfgsForExactDay.projector()`.
  - `getDbDateStr(new Date(ts - offset))` pattern.
  - current task due/deadline priority semantics.

### Step 2: Add adapter from projection to Planner model

- Convert `ScheduleProjectionDay` to `PlannerDay` for one narrow path or test harness first.
- Keep existing `planner.selectors.ts` behavior until parity tests pass.

### Step 3: Add adapter from projection to Schedule/SVE model

- Use projection timed items as input to existing layout/blocking algorithms.
- Do not rewrite `createScheduleDays()` in the first pass.

### Step 4: New features consume projection directly

- Timeline should consume `ScheduleProjectionDay.timed` and deadline items.
- Countdown should add projection item kind after its entity exists.
- Widgets should consume projection with platform-specific filters.

## 7. Tests needed before implementation is considered safe

### Unit tests

Create `schedule-projection.util.spec.ts` covering:

1. `dueWithTime` wins over `dueDay` for legacy tasks with both fields.
2. `dueDay` maps to all-day/floating day item.
3. `dueWithTime` maps to timed item with duration from remaining estimate.
4. `deadlineWithTime` maps with offset-aware day.
5. `deadlineDay` maps as deadline item.
6. Repeat config with `startTime` maps to timed repeat projection.
7. Repeat config without `startTime` maps to floating repeat projection.
8. Deleted/paused repeat instances are excluded via existing selector projector.
9. Timed calendar event maps to timed item.
10. All-day calendar event maps to all-day item.
11. `startOfNextDayDiffMs` shifts timestamp day membership correctly.
12. Planner day order/floating Today tasks preserve existing `plannerDayMap`/TODAY ordering.

### Regression checks

Before switching consumers:

- Existing planner selector specs.
- Existing schedule map-data specs.
- Time-zone specs for date service and schedule/planner dialogs.

## 8. Implementation-ready first slice

Title: Add pure ScheduleProjection model/util with tests.

Scope:

- Add `src/app/features/schedule/schedule-projection/schedule-projection.model.ts`.
- Add `src/app/features/schedule/schedule-projection/schedule-projection.util.ts`.
- Add `src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts`.
- Do not change existing Planner/Schedule consumers yet.

Acceptance criteria:

- Projection can map tasks, repeat configs, and calendar events for a list of day dates.
- Projection tests cover due fields, repeat, calendar, deadlines, and logical-day offset.
- No UI behavior changes.

Validation commands:

```bash
npm run test:file src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts
npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection.model.ts
npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection.util.ts
npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts
```

## 9. Remaining open questions

1. Should `ScheduleProjectionItemBase.source` be `unknown` or a typed union from the beginning?
2. Should `deadline` be its own `kind` or a `role` on task items?
3. Should floating Today tasks come from `selectTodayTaskIds` or `plannerDayMap` in all views?
4. Should Schedule/SVE adapter happen before Timeline MVP, or should Timeline consume projection directly first?
5. Should projection include completed tasks when showing history/archive calendar views?
