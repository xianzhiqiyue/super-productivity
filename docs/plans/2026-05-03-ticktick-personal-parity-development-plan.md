# TickTick Personal Parity Development Plan (No Collaboration)

Status: draft  
Date: 2026-05-03  
Requirements: `docs/requirements/ticktick-parity-non-collab.md`  
Architecture: `docs/architecture/ticktick-personal-parity-architecture.md`  
Module design: `docs/design/ticktick-personal-parity-modules.md`

## 1. Delivery route

SOP lane:

- Overall initiative: Lane 3, because it touches data model, sync, platform integrations, mobile/native features, and import/export.
- Individual UI-only slices: Lane 2 when no durable data/platform change is involved.
- Discovery-only spikes: Lane 0.

Definition of ready for each implementation slice:

- Requirement ID and user scenario.
- Scope and non-goals.
- Affected platforms.
- Data/sync/privacy impact.
- UX note or wireframe direction.
- Test plan.
- Rollback/migration plan if data changes.

## Phase 0 progress checkpoint (2026-05-03)

Completed Phase 0 documentation outputs:

- Feature matrix: `docs/requirements/ticktick-personal-parity-feature-matrix.md`.
- ADR drafts: `docs/decisions/2026-05-03-ticktick-personal-parity-adrs.md`.

Accepted scope decision:

- Collaboration, shared lists, assignees, member permissions, real-time collaboration, and mandatory accounts remain out of scope.

Proposed architecture decisions ready for review/implementation validation:

1. Shared schedule projection layer.
2. Capture parser facade.
3. Typed reminder variants.
4. Habit facade before new habit store.
5. First-class countdown entity with optional task links.
6. Provider/plugin-first network integrations.

Next implementation-ready discovery slices:

1. Audit current schedule/planner/repeat selectors and propose exact `ScheduleProjection` API path.
2. Audit current add-task short syntax and define parser facade integration point.
3. Audit current reminder model/effects and draft migration shape for multiple typed reminders.

## 2. Phase 0: Audit and decisions

Goal: reduce architectural uncertainty before broad implementation.

Tasks:

1. Build detailed feature matrix: TickTick feature -> current support -> gap -> module -> platform -> complexity.
2. Audit current task date fields, repeat config, reminders, schedule/planner projections.
3. Decide countdown entity vs task-derived countdown.
4. Decide habit facade vs new habit store.
5. Decide schedule projection API location.
6. Decide reminder discriminated union shape.
7. Spike TickTick export/import format.
8. Produce ADR updates for durable decisions.

Deliverables:

- Feature matrix doc.
- ADR/design notes for countdown, habit, schedule projection, reminders.
- Import feasibility note.

Validation:

- Read-only code audit evidence.
- No implementation beyond spikes/prototypes unless isolated.

## 3. Phase 1: Foundation slices

Goal: create shared foundations that later features reuse.

### 1.1 Schedule projection foundation

Scope:

- Shared projection service/selectors for tasks, repeats, external events.
- Range-based projection API.
- Logical-day/time-zone tests.

Acceptance:

- Calendar/planner can consume projection without behavior regression.
- Projection has unit tests for representative ranges and repeats.

### 1.2 Capture parser foundation

Scope:

- Parser facade.
- Chinese/English parser tests.
- Draft model and confidence/ambiguity result.
- Add-task-bar integration behind preview-disabled default if needed.

Acceptance:

- Parser extracts date/time/tag/project/priority/reminder/repeat from common Chinese and English inputs.
- Ambiguous results are represented, not silently guessed.

### 1.3 Reminder model foundation

Scope:

- Extend reminder model for multiple reminders and relative reminders.
- Migration for existing reminders.
- Effect tests for LOCAL_ACTIONS / remote replay safety.

Acceptance:

- Existing reminder behavior remains unchanged after migration.
- Multiple reminders are persisted, exported, and synced.

## Implementation checkpoint (2026-05-03): ScheduleProjection foundation

Implemented first foundation slice from Slice A:

- Added pure schedule projection model/util/spec under `src/app/features/schedule/schedule-projection/`.
- No existing Planner/Schedule UI consumers were changed.
- Projection currently maps tasks, deadlines, repeat configs, calendar events, planner floating tasks, and logical-day offset behavior.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection.model.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection.util.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts` passed.
- `npm run test:file src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add adapter tests comparing `ScheduleProjection` output to current Planner/Schedule expectations.
2. Implement Capture Parser facade wrapping existing `shortSyntax`.
3. Implement ReminderV2 projection over existing task reminder fields.

## Implementation checkpoint (2026-05-03): Capture Parser facade

Implemented second foundation slice from Slice B:

- Added `src/app/features/tasks/capture/capture.model.ts`.
- Added `src/app/features/tasks/capture/capture-parser.util.ts`.
- Added `src/app/features/tasks/capture/capture-parser.util.spec.ts`.
- The facade wraps existing `shortSyntax()` and exposes `CaptureCommand -> ParsedTaskDraft` without changing AddTaskBar/UI behavior.
- Covered current syntax mapping for defaults, project, tags, date-only, date-time, estimate/spent, URL attachments, and combine mode.

Validation evidence:

- `npm run checkFile src/app/features/tasks/capture/capture.model.ts` passed.
- `npm run checkFile src/app/features/tasks/capture/capture-parser.util.ts` passed.
- `npm run checkFile src/app/features/tasks/capture/capture-parser.util.spec.ts` passed.
- `npm run test:file src/app/features/tasks/capture/capture-parser.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Refactor `AddTaskBarParserService` to use the capture facade internally while preserving behavior.
2. Implement `ReminderV2` projection over existing task reminder fields.
3. Add ScheduleProjection adapter tests before wiring Planner/Schedule consumers.

## Implementation checkpoint (2026-05-03): ReminderV2 projection

Implemented third foundation slice from Slice C:

- Added `src/app/features/reminder/reminder-v2.model.ts`.
- Added `src/app/features/reminder/reminder-projection.util.ts`.
- Added `src/app/features/reminder/reminder-projection.util.spec.ts`.
- The projection maps current task reminder fields into typed reminders without changing `ReminderService`, worker, reducers, native scheduling, or UI.
- Covered current sources: `Task.remindAt`, `Task.deadlineRemindAt`, and due-day auto notifications derived from `dueDay + notificationHour`.

Validation evidence:

- `npm run checkFile src/app/features/reminder/reminder-v2.model.ts` passed.
- `npm run checkFile src/app/features/reminder/reminder-projection.util.ts` passed.
- `npm run checkFile src/app/features/reminder/reminder-projection.util.spec.ts` passed.
- `npm run test:file src/app/features/reminder/reminder-projection.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Refactor `ReminderService` and mobile notification effects to consume `ReminderV2` projection behind compatibility adapters.
2. Refactor `AddTaskBarParserService` to consume the capture facade while preserving behavior.
3. Add ScheduleProjection adapter tests before wiring Planner/Schedule consumers.

## Implementation checkpoint (2026-05-03): AddTaskBar parser facade integration

Implemented first behavior-preserving integration slice after foundation work:

- Updated `src/app/features/tasks/add-task-bar/add-task-bar-parser.service.ts` to call `parseCaptureCommand()` internally.
- Preserved existing `AddTaskBarStateService` update behavior and did not change AddTaskBar UI or task creation flow.
- This makes the AddTaskBar parser path share the same `CaptureCommand -> ParsedTaskDraft` facade that future global quick-add, widget, voice, browser, URL, and email-provider capture sources can reuse.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar-parser.service.ts` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-bar-parser.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add/adjust AddTaskBar parser specs to assert facade-backed behavior explicitly once browser test runner is available.
2. Refactor `ReminderService` and mobile notification effects to consume `ReminderV2` projection behind compatibility adapters.
3. Add ScheduleProjection adapter tests before wiring Planner/Schedule consumers.

## Implementation checkpoint (2026-05-03): ReminderService ReminderV2 compatibility adapter

Implemented second behavior-preserving integration slice after foundation work:

- Updated `src/app/features/reminder/reminder.service.ts` to build worker reminders through `buildReminderProjection()`.
- Preserved the legacy worker/dialog reminder ID contract:
  - scheduled task reminders keep task ID as worker ID;
  - deadline reminders keep the existing `<taskId>_deadline` suffix.
- Kept current scheduling, activation, duplicate precedence, worker, reducers, persistence, native notification, and UI behavior unchanged.
- This makes `ReminderService` consume the typed `ReminderV2` projection while keeping the rollout reversible.

Validation evidence:

- `npm run checkFile src/app/features/reminder/reminder.service.ts` passed.
- `npm run test:file src/app/features/reminder/reminder.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Refactor mobile/native notification effects to consume `ReminderV2` projection behind compatibility adapters.
2. Add ReminderService specs for schedule/deadline ID compatibility once browser test runner is available.
3. Add ScheduleProjection adapter tests before wiring Planner/Schedule consumers.

## Implementation checkpoint (2026-05-03): Mobile notification ReminderV2 compatibility adapter

Implemented third behavior-preserving integration slice after foundation work:

- Updated `src/app/features/mobile/store/mobile-notification.effects.ts` to build native scheduled reminder inputs through `buildReminderProjection()`.
- Preserved existing native/mobile notification contracts:
  - task-time notifications still use `generateNotificationId(taskId)`, `reminderId: taskId`, `relatedId: taskId`, and `reminderType: 'TASK'`;
  - due-date auto notifications still use `generateNotificationId(taskId + '_dueday')`, `reminderId: taskId`, `relatedId: taskId`, and `reminderType: 'DUE_DATE'`.
- Kept current past-reminder skip behavior, permission checks, cancellation tracking, and native scheduling service unchanged.
- Did not add deadline reminders to native scheduling in this slice; that remains a separate product/behavior decision.

Validation evidence:

- `npm run checkFile src/app/features/mobile/store/mobile-notification.effects.ts` passed.
- `npm run test:file src/app/features/mobile/store/mobile-notification.effects.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add focused mobile notification specs for ReminderV2 task-time and due-date compatibility once browser test runner is available.
2. Decide whether mobile/native deadline reminders should be enabled as a new behavior slice.
3. Add ScheduleProjection adapter tests before wiring Planner/Schedule consumers.

## Implementation checkpoint (2026-05-03): ScheduleProjection adapter contract tests

Implemented a pre-wiring safety slice for Schedule/Planner consumers:

- Extended `src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts` with an adapter-contract test.
- Locked the projection buckets needed before replacing `ScheduleService` / `mapToScheduleDays` inputs:
  - timed tasks map to the scheduled-task lane;
  - planner floating tasks stay ordered in the floating lane;
  - scheduled repeat configs map to the timed repeat lane;
  - unscheduled repeat configs map to the floating repeat lane;
  - calendar events map to the calendar timed lane.
- Recorded the current Schedule UI event-type mapping in the spec so future adapter work can be behavior-preserving.
- No Schedule/Planner UI consumer was rewired in this slice.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts` passed.
- `npm run test:file src/app/features/schedule/schedule-projection/schedule-projection.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add a pure adapter utility that maps `ScheduleProjectionDay` back to current `ScheduleDay`/`SVE` structures without changing `ScheduleService` consumers.
2. Decide whether mobile/native deadline reminders should be enabled as a new behavior slice.
3. Add focused mobile notification specs once a Chrome test runner is available.

## Implementation checkpoint (2026-05-03): ScheduleProjection to ScheduleDay pure adapter

Implemented the first Schedule/Planner adapter slice without rewiring UI consumers:

- Added `src/app/features/schedule/schedule-projection/schedule-projection-to-schedule-day.util.ts`.
- Added `src/app/features/schedule/schedule-projection/schedule-projection-to-schedule-day.util.spec.ts`.
- The adapter maps projection buckets back to current Schedule structures:
  - timed task -> `SVEType.ScheduledTask`;
  - floating/date task -> `SVEType.TaskPlannedForDay`;
  - timed repeat -> `SVEType.ScheduledRepeatProjection`;
  - floating repeat -> `SVEType.RepeatProjection`;
  - calendar event -> `SVEType.CalendarEvent`.
- Deadline projection items remain explicit and are not silently mapped because current `ScheduleDay/SVE` has no deadline-specific type.
- No `ScheduleService`, `mapToScheduleDays`, Planner, or Schedule UI consumer was changed in this slice.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection-to-schedule-day.util.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule-projection/schedule-projection-to-schedule-day.util.spec.ts` passed.
- `npm run test:file src/app/features/schedule/schedule-projection/schedule-projection-to-schedule-day.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add an opt-in ScheduleService build path that uses `buildScheduleProjection()` + adapter behind a local helper/spec, still without changing runtime default.
2. Decide whether mobile/native deadline reminders should be enabled as a new behavior slice.
3. Add focused adapter comparison specs against selected `mapToScheduleDays` fixtures once a Chrome test runner is available.

## Implementation checkpoint (2026-05-03): ScheduleService projection opt-in path

Implemented a service-level opt-in path for future Schedule/Planner rewiring:

- Updated `src/app/features/schedule/schedule.service.ts` with `buildScheduleDaysFromProjection()`.
- The new method uses `buildScheduleProjection()` plus `scheduleProjectionToScheduleDays()`.
- Runtime default remains unchanged: `createScheduleDaysComputed()` and `buildScheduleDays()` still use the existing `mapToScheduleDays()` path.
- The opt-in path combines current timeline task buckets, repeat buckets, planner day map, calendar entries, and `DateService.getStartOfNextDayDiffMs()`.
- Deadlines are explicitly disabled for this compatibility path because current `ScheduleDay/SVE` has no deadline-specific entry type.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule.service.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule.service.spec.ts` passed.
- `npm run test:file src/app/features/schedule/schedule.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add focused adapter comparison specs against selected `mapToScheduleDays` fixtures once a Chrome test runner is available.
2. Decide whether mobile/native deadline reminders should be enabled as a new behavior slice.
3. Start Phase 2 quick-add preview design now that capture/reminder/schedule foundations have compatibility seams.

## Design checkpoint (2026-05-03): Quick-add preview

Started Phase 2.1 after capture/reminder/schedule foundation seams were created:

- Added `docs/design/quick-add-preview-design.md`.
- Audited current AddTaskBar parse/create flow:
  - `AddTaskBarComponent._setupTextParsing()`;
  - `AddTaskBarParserService.parseAndUpdateText()`;
  - `parseCaptureCommand()`;
  - `AddTaskBarStateService`;
  - `AddTaskBarComponent.addTask()`.
- Defined first implementation route as a pure preview projection before any UI behavior change.
- Preserved current fast-add, autocomplete, new-tag confirmation, and task creation behavior as non-regression constraints.

Next implementation-safe options:

1. Implement Slice 1: pure `ParsedTaskDraft -> AddTaskPreview` projection model/util/spec without runtime behavior changes.
2. Then integrate preview into `AddTaskBarStateService` after the pure projection is tested.
3. Defer settings/ambiguity submit blocking until preview rendering is stable.

## Implementation checkpoint (2026-05-03): Quick-add preview pure projection

Implemented Phase 2.1 Slice 1 without AddTaskBar runtime behavior changes:

- Added `src/app/features/tasks/add-task-bar/add-task-preview.model.ts`.
- Added `src/app/features/tasks/add-task-bar/parsed-task-draft-to-add-task-preview.util.ts`.
- Added `src/app/features/tasks/add-task-bar/parsed-task-draft-to-add-task-preview.util.spec.ts`.
- The pure projection maps `ParsedTaskDraft` into stable preview fields for title, project, date/time, tags, new tags, estimate, spent, reminder, repeat, priority, and attachments.
- The projection flags `ambiguous` / `unsupported` parse results or non-empty ambiguities as blocking metadata for a later UI/settings slice.
- No `AddTaskBarStateService`, `AddTaskBarParserService`, `AddTaskBarComponent`, template, or submit behavior was changed in this slice.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview.model.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/parsed-task-draft-to-add-task-preview.util.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/parsed-task-draft-to-add-task-preview.util.spec.ts` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/parsed-task-draft-to-add-task-preview.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Integrate preview state into `AddTaskBarStateService` and `AddTaskBarParserService` while preserving existing field updates.
2. Add read-only inline preview UI after state integration is covered by specs.
3. Keep settings/ambiguity submit blocking deferred until preview rendering is stable.

## Implementation checkpoint (2026-05-03): Quick-add preview parser state integration

Implemented Phase 2.1 Slice 2 without AddTaskBar UI or submit behavior changes:

- Updated `src/app/features/tasks/add-task-bar/add-task-bar.const.ts` with `preview: AddTaskPreview | null`.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar-state.service.ts` with `updatePreview()` and `clearPreview()`.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar-parser.service.ts` to build and store `AddTaskPreview` after successful `parseCaptureCommand()`.
- Empty input, null config, parser reset, and reset-after-add clear preview state.
- Existing parsed state updates for clean text, project, tags, date/time, estimate/spent, and attachments remain the runtime source for task creation.
- No template/component submit path was changed.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.const.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar-state.service.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar-parser.service.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar-state.service.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar-parser.service.spec.ts` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-bar-state.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-bar-parser.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add read-only inline preview UI component consuming `state.preview`, with no submit behavior changes.
2. Add component tests for preview rendering once browser test runner is available.
3. Keep settings/ambiguity submit blocking deferred until preview rendering is stable.

## Implementation checkpoint (2026-05-03): Quick-add read-only inline preview UI

Implemented Phase 2.1 Slice 3 as a read-only UI surface:

- Added `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.ts`.
- Added `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.html`.
- Added `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.scss`.
- Added `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts`.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.ts` to import the preview component.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.html` to render `stateService.state().preview` when not in search mode.
- Preview remains read-only and hides for title-only non-ambiguous parses to avoid clutter.
- Enter/add submit, autocomplete, tag creation confirmation, and task creation paths were not changed.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.html` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.scss` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.html` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add clear-field interactions that reuse existing syntax removal helpers, while preserving submit behavior.
2. Add component/browser verification once Chrome test runner is available.
3. Keep settings/ambiguity submit blocking deferred until clear/edit interactions are stable.

## Implementation checkpoint (2026-05-03): Quick-add preview clear-field interactions

Implemented Phase 2.1 Slice 4 as non-submit preview interactions:

- Updated `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.ts` with `clearField` output.
- Updated `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.html` with per-chip clear buttons when `field.canClear` is true.
- Updated `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.scss` with token-based clear button styling.
- Updated `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts` to cover clear output emission.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.html` to handle `(clearField)`.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.ts` with `clearPreviewField()`.
- Clear behavior reuses existing syntax removal/state clear paths:
  - tags/new tags -> `removeShortSyntaxFromInput(..., 'tags')` + `clearTags()`;
  - date/time/reminder -> `removeShortSyntaxFromInput(..., 'date')` + `clearDate()` + clear reminder option;
  - estimate/spent -> `removeShortSyntaxFromInput(..., 'estimate')` + `clearEstimate()` + clear spent;
  - attachments -> `removeShortSyntaxFromInput(..., 'urls')` + `clearAttachments()`;
  - repeat -> `clearRepeatSetting()`.
- Submit behavior, autocomplete, task creation, and ambiguity gating remain unchanged.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.html` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.scss` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.html` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add settings/ambiguity-gate design before changing submit behavior.
2. Add component/browser verification once Chrome test runner is available.
3. Start another personal parity slice such as mobile/native deadline reminder decision or Eisenhower MVP design.

## Design checkpoint (2026-05-03): Quick-add preview settings/ambiguity gate

Completed the design gate before changing AddTaskBar submit behavior:

- Updated `docs/design/quick-add-preview-design.md` with the settings and ambiguity gate design.
- Audited the current submit and settings seams:
  - `AddTaskBarComponent.addTask()` remains the sole task creation gate for the AddTaskBar surface;
  - autocomplete-open and in-progress-submit branches currently return before task creation;
  - new short-syntax tags are confirmed immediately before creation;
  - `ShortSyntaxConfig` / `SHORT_SYNTAX_FORM_CFG` is the preferred home for quick-add parser and preview behavior settings.
- Proposed a behavior-preserving config shape:
  - `quickAddPreviewMode?: 'smart' | 'always' | 'off'`;
  - `isBlockQuickAddOnParserAmbiguity?: boolean`;
  - default `smart` + no ambiguity blocking to preserve current fast-add behavior.
- Defined a pure submit-decision helper as the next implementation seam before touching `addTask()`.

Validation evidence:

- Documentation-only change; no TypeScript/SCSS/HTML runtime files modified in this slice.

Next implementation-safe options:

1. Implement the pure quick-add submit-decision helper/spec with no component behavior changes.
2. Add config model/default/form fields for preview mode and ambiguity blocking.
3. Wire the helper into `AddTaskBarComponent.addTask()` only after helper/config tests are in place.

## Implementation checkpoint (2026-05-03): Quick-add submit decision helper

Implemented the first settings/ambiguity-gate implementation seam without changing AddTaskBar runtime behavior:

- Added `src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.ts`.
- Added `src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.spec.ts`.
- The pure helper decides whether quick-add should submit or pause for preview confirmation based on:
  - preview presence;
  - `quickAddPreviewMode` (`smart` / `always` / `off`);
  - `isBlockQuickAddOnParserAmbiguity`;
  - whether the current preview was already confirmed.
- No `AddTaskBarComponent`, config model/defaults, settings form, template, parser, or task creation behavior was changed in this slice.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.spec.ts` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add config model/default/form fields for quick-add preview mode and ambiguity blocking.
2. Add translation keys for the settings labels/help text.
3. Wire the helper into `AddTaskBarComponent.addTask()` after config defaults are available.

## Implementation checkpoint (2026-05-03): Quick-add preview config fields

Implemented the settings model/form slice without wiring submit behavior:

- Updated `src/app/features/config/global-config.model.ts` with `QuickAddPreviewMode` and optional `ShortSyntaxConfig` fields:
  - `quickAddPreviewMode?: 'smart' | 'always' | 'off'`;
  - `isBlockQuickAddOnParserAmbiguity?: boolean`.
- Updated `src/app/features/config/default-global-config.const.ts` defaults:
  - `quickAddPreviewMode: 'smart'`;
  - `isBlockQuickAddOnParserAmbiguity: false`.
- Updated `src/app/features/config/form-cfgs/short-syntax-form.const.ts` with the preview mode select and ambiguity-blocking checkbox.
- Updated `src/app/t.const.ts` and `src/assets/i18n/zh.json` with setting labels/help text.
- Updated `quick-add-submit-decision.util.ts` to type its config from `ShortSyntaxConfig`.
- No `AddTaskBarComponent.addTask()` wiring or task creation behavior changed in this slice.

Validation evidence:

- `npm run checkFile src/app/features/config/global-config.model.ts` passed.
- `npm run checkFile src/app/features/config/default-global-config.const.ts` passed.
- `npm run checkFile src/app/features/config/form-cfgs/short-syntax-form.const.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.ts` passed.
- `npm run checkFile src/app/t.const.ts` passed.
- `node -e "JSON.parse(require('fs').readFileSync('src/assets/i18n/zh.json','utf8'))"` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Wire `getQuickAddSubmitDecision()` into `AddTaskBarComponent.addTask()` while preserving existing autocomplete/new-tag ordering.
2. Add AddTaskBar component specs for smart/default, always-preview first-submit block, and ambiguity-blocking behavior.
3. Add a small UI highlight/confirmation state for blocked preview submits.

## Implementation checkpoint (2026-05-03): Quick-add submit gate wiring

Implemented the submit-decision wiring slice with default behavior preserved:

- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.ts` to call `getQuickAddSubmitDecision()` inside `addTask()` after the existing autocomplete/empty-title early returns and before new-tag confirmation/task creation.
- Added current-preview confirmation tracking so `quickAddPreviewMode: 'always'` blocks the first submit for the same input/preview and allows a second Enter/click Add as explicit confirmation.
- Kept `quickAddPreviewMode: 'smart'` as the default fast-add path.
- Kept autocomplete-open, duplicate-submit guard, empty-input guard, new-tag confirmation, and task creation source fields unchanged.
- Reset preview confirmation after successful task creation.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` with coverage for:
  - smart/default preview mode still submitting;
  - always-preview first submit blocking and second submit creating;
  - ambiguity blocking when enabled.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add visible preview confirmation/highlight copy for blocked submits so users understand why Enter paused.
2. Add browser/manual smoke once a Chrome runner is available.
3. Extend parser confidence examples for Chinese/English ambiguous dates before enabling ambiguity blocking by default.

## Implementation checkpoint (2026-05-03): Quick-add preview submit feedback

Implemented visible feedback for preview-blocked submits:

- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.ts` with `previewSubmitBlockReason` UI state.
- The state is set when `getQuickAddSubmitDecision()` blocks submit and is reset on input changes, clear-field interactions, and successful add/reset.
- Updated `src/app/features/tasks/add-task-bar/add-task-bar.component.html` to pass the block reason into the preview component.
- Updated `src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.*` to:
  - keep preview visible when a submit was blocked, even for title-only previews;
  - highlight the preview area for blocked submits;
  - show translated warning copy for always-preview confirmation and ambiguity confirmation.
- Updated `src/app/t.const.ts` and `src/assets/i18n/zh.json` with the new copy.
- Updated preview and AddTaskBar specs to cover submit-block reason display/state.

Validation evidence:

- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.html` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.scss` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.html` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/add-task-bar/quick-add-submit-decision.util.ts` passed.
- `npm run checkFile src/app/t.const.ts` passed.
- `node -e "JSON.parse(require('fs').readFileSync('src/assets/i18n/zh.json','utf8'))"` passed.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-preview/add-task-preview.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add manual/browser smoke evidence once a Chrome runner is available.
2. Extend parser confidence examples for Chinese/English ambiguous dates.
3. Move to the next TickTick personal parity slice, such as mobile/native deadline reminder decision or calendar parity design.

## Implementation checkpoint (2026-05-03): Capture parser ambiguity examples

Implemented the first parser confidence-quality slice for quick-add preview:

- Added `src/app/features/tasks/capture/capture-ambiguity.util.ts`.
- Added `src/app/features/tasks/capture/capture-ambiguity.util.spec.ts`.
- Updated `src/app/features/tasks/capture/capture-parser.util.ts` so enabled due parsing can mark selected vague `@...` clauses as `confidence: 'ambiguous'` with `ambiguities[]`.
- Updated `src/app/features/tasks/capture/capture-parser.util.spec.ts` with English and Chinese vague due syntax coverage.
- Updated `docs/design/quick-add-preview-design.md` with the initial ambiguity example matrix and future parser quality work.
- Ambiguity blocking remains opt-in through `isBlockQuickAddOnParserAmbiguity`; defaults remain unchanged.

Validation evidence:

- `npm run checkFile src/app/features/tasks/capture/capture-ambiguity.util.ts` passed.
- `npm run checkFile src/app/features/tasks/capture/capture-ambiguity.util.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/capture/capture-parser.util.ts` passed.
- `npm run checkFile src/app/features/tasks/capture/capture-parser.util.spec.ts` passed.
- `npm run test:file src/app/features/tasks/capture/capture-ambiguity.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/tasks/capture/capture-parser.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add manual/browser smoke evidence once a Chrome runner is available.
2. Add parser examples for Chinese exact weekday/date phrases after deciding supported scope.
3. Move to another TickTick personal parity slice such as mobile/native deadline reminder decision or calendar parity design.

## Implementation checkpoint (2026-05-03): Chinese exact due parser MVP

Implemented the first Chinese exact-date quick-add parser slice:

- Added `src/app/features/tasks/chinese-due-parser.util.ts`.
- Added `src/app/features/tasks/chinese-due-parser.util.spec.ts`.
- Updated `src/app/features/tasks/short-syntax.ts` to use the Chinese parser as a fallback inside existing `@...` due parsing after Chrono parsing and before numeric-hour fallback.
- Updated `src/app/features/tasks/capture/capture-parser.util.spec.ts` with facade coverage for:
  - `写报告 @明天` -> date-only due day;
  - `提交周报 @下周五` -> date-only due day.
- Updated `docs/design/quick-add-preview-design.md` with the supported Chinese exact due MVP scope.
- Vague Chinese expressions such as `@下周` and `@稍后` remain unparsed exact dates and are handled by the ambiguity detector.

Validation evidence:

- `npm run checkFile src/app/features/tasks/chinese-due-parser.util.ts` passed.
- `npm run checkFile src/app/features/tasks/chinese-due-parser.util.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/short-syntax.ts` passed.
- `npm run checkFile src/app/features/tasks/capture/capture-parser.util.spec.ts` passed.
- `npm run test:file src/app/features/tasks/chinese-due-parser.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/tasks/capture/capture-parser.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add Chinese time-of-day MVP (`@明天 5点`, `@明天 17:30`) if product scope accepts it.
2. Add manual/browser smoke evidence once a Chrome runner is available.
3. Move to the next TickTick personal parity slice such as mobile/native deadline reminder decision or calendar parity design.

## Implementation checkpoint (2026-05-03): Chinese due time MVP

Extended the Chinese quick-add parser to support planned times:

- Updated `src/app/features/tasks/chinese-due-parser.util.ts` to parse time fragments in Chinese due clauses.
- Updated `src/app/features/tasks/chinese-due-parser.util.spec.ts` with planned-time coverage for:
  - `@明天 5点`;
  - `@明天 17:30`;
  - `@下周五 下午5点`.
- Updated `src/app/features/tasks/short-syntax.ts` so Chinese date-only expressions still produce `hasPlannedTime: false`, while Chinese date+time expressions produce planned `dueWithTime`.
- Updated `src/app/features/tasks/capture/capture-parser.util.spec.ts` with facade coverage for `提交周报 @下周五 下午5点`.
- Updated `docs/design/quick-add-preview-design.md` with Chinese due time MVP scope and rules.

Validation evidence:

- `npm run checkFile src/app/features/tasks/chinese-due-parser.util.ts` passed.
- `npm run checkFile src/app/features/tasks/chinese-due-parser.util.spec.ts` passed.
- `npm run checkFile src/app/features/tasks/short-syntax.ts` passed.
- `npm run checkFile src/app/features/tasks/capture/capture-parser.util.spec.ts` passed.
- `npm run test:file src/app/features/tasks/chinese-due-parser.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/tasks/capture/capture-parser.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Add manual/browser smoke evidence once a Chrome runner is available.
2. Decide whether bare `5点` should infer afternoon from user preference or remain literal.
3. Move to the next TickTick personal parity slice such as mobile/native deadline reminder decision or calendar parity design.

## Decision checkpoint (2026-05-03): Mobile/native deadline reminders

Completed the design gate for native deadline reminders:

- Added `docs/decisions/2026-05-03-mobile-native-deadline-reminders.md`.
- Updated `docs/architecture/2026-05-03-reminder-model-effects-audit.md` with the follow-up decision.
- Decision: do not enable native scheduling for `TaskDeadlineReminderV2` yet.
- Reason: current native action queues carry task IDs only, and snooze/tap handlers route through normal task reminder behavior (`reScheduleTaskWithTime` / `dismissReminderOnly`) instead of deadline-specific behavior (`setDeadline` / `clearDeadlineReminder`).
- Defined the gated implementation path:
  1. pure native reminder payload adapter;
  2. native action bridge type propagation;
  3. frontend action handling by reminder kind;
  4. enable native deadline scheduling only after the above are verified.

Validation evidence:

- Documentation/design-only change; no TypeScript/SCSS/HTML runtime files modified in this slice.
- Inspected `MobileNotificationEffects`, `buildReminderProjection`, `CapacitorReminderService`, Android `ReminderAlarmReceiver`, `ReminderActionReceiver`, `ReminderNotificationHelper`, and `SuperSyncBackgroundProvider`.

Next implementation-safe options:

1. Add a pure `ReminderV2 -> native reminder payload` adapter and specs with no runtime scheduling change.
2. Then extend native action payloads/queues with reminder kind.
3. Then implement deadline-specific frontend action handling before enabling native deadline scheduling.

## Implementation checkpoint (2026-05-03): Native reminder payload adapter

Implemented Slice A from the mobile/native deadline reminder decision without changing runtime scheduling:

- Added `src/app/features/reminder/native-reminder-payload.util.ts`.
- Added `src/app/features/reminder/native-reminder-payload.util.spec.ts`.
- The pure adapter maps current `ReminderV2` kinds to native scheduling payloads:
  - `taskTime` -> preserves current `TASK` contract with `generateNotificationId(taskId)` and `reminderId: taskId`;
  - `dueDateAuto` -> preserves current `DUE_DATE` contract with `generateNotificationId(taskId + '_dueday')` and `reminderId: taskId`;
  - `taskDeadline` -> defines future `TASK_DEADLINE` payload with `generateNotificationId(taskId + '_deadline')` and `reminderId: taskId + '_deadline'`.
- Updated `docs/decisions/2026-05-03-mobile-native-deadline-reminders.md` with the Slice A checkpoint.
- No `MobileNotificationEffects`, native bridge, or runtime notification scheduling behavior changed in this slice.

Validation evidence:

- `npm run checkFile src/app/features/reminder/native-reminder-payload.util.ts` passed.
- `npm run checkFile src/app/features/reminder/native-reminder-payload.util.spec.ts` passed.
- `npm run test:file src/app/features/reminder/native-reminder-payload.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Use the adapter for existing task-time and due-date auto scheduling behind behavior-preserving specs.
2. Extend native action payloads/queues with `reminderKind`.
3. Add deadline-specific frontend action handling before enabling native deadline scheduling.

## Implementation checkpoint (2026-05-03): Mobile notification adapter wiring

Refactored existing mobile native scheduling to use the pure native reminder payload adapter without changing runtime behavior:

- Updated `src/app/features/mobile/store/mobile-notification.effects.ts` to use:
  - `taskTimeReminderToNativePayload()` for existing task-time reminders;
  - `dueDateAutoReminderToNativePayload()` for existing due-date auto notifications;
  - `nativeNotificationIdForTaskTime()` and `nativeNotificationIdForDueDateAuto()` for cancellation IDs.
- Updated `src/app/features/reminder/native-reminder-payload.util.ts` with explicit native notification ID helpers.
- Updated `src/app/features/reminder/native-reminder-payload.util.spec.ts` with helper coverage.
- Preserved existing native contracts:
  - task-time notifications still use `TASK`, `generateNotificationId(taskId)`, and `reminderId: taskId`;
  - due-date auto notifications still use `DUE_DATE`, `generateNotificationId(taskId + '_dueday')`, and `reminderId: taskId`.
- Did not wire `taskDeadline` into `MobileNotificationEffects`; native deadline scheduling remains gated.

Validation evidence:

- `npm run checkFile src/app/features/mobile/store/mobile-notification.effects.ts` passed.
- `npm run checkFile src/app/features/reminder/native-reminder-payload.util.ts` passed.
- `npm run checkFile src/app/features/reminder/native-reminder-payload.util.spec.ts` passed.
- `npm run test:file src/app/features/reminder/native-reminder-payload.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `npm run test:file src/app/features/mobile/store/mobile-notification.effects.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Extend native action payloads/queues with `reminderKind`.
2. Add frontend action handling by reminder kind.
3. Only then enable `taskDeadline` native scheduling.

## Implementation checkpoint (2026-05-03): Android reminder action payload queues

Implemented the native action bridge type-propagation slice while keeping frontend behavior compatible:

- Updated Android queues:
  - `ReminderDoneQueue.kt` stores `{ taskId, reminderKind }`;
  - `ReminderTapQueue.kt` stores `{ taskId, reminderKind }`;
  - `ReminderSnoozeQueue.kt` stores `{ taskId, newRemindAt, reminderKind }`.
- Updated Android notification/tap plumbing:
  - `ReminderNotificationHelper.kt` includes `REMINDER_TYPE` in tap intents and displays deadline reminder text for future `TASK_DEADLINE`;
  - `ReminderActionReceiver.kt` forwards `reminderType` into done/snooze queues;
  - `CapacitorMainActivity.kt` maps `REMINDER_TYPE` to `reminderKind` for tap push/pull delivery.
- Updated TypeScript bridge:
  - `android-interface.ts` defines typed reminder action events and parses both legacy and typed queue entries;
  - `android.effects.ts` drains typed queues on resume;
  - `reminder.module.ts` keeps current behavior by extracting `taskId` and ignoring `reminderKind` for now.
- Added `src/app/features/android/android-interface.spec.ts` for legacy/typed queue parsing.
- Native deadline scheduling remains disabled; action behavior by `reminderKind` is the next gate.

Validation evidence:

- `npm run checkFile src/app/features/android/android-interface.ts` passed.
- `npm run checkFile src/app/features/android/android-interface.spec.ts` passed.
- `npm run checkFile src/app/features/android/store/android.effects.ts` passed.
- `npm run checkFile src/app/features/reminder/reminder.module.ts` passed.
- `npm run test:file src/app/features/android/android-interface.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.
- `cd android && ./gradlew :app:compileDebugKotlin` could not run because `JAVA_HOME` is unset and no `java` binary is available in PATH.

Next implementation-safe options:

1. Add frontend reminder action handling by `reminderKind` for Android/iOS event paths.
2. Then update stale-suppression/native scheduling for `TASK_DEADLINE`.
3. Finally enable `taskDeadline` scheduling in `MobileNotificationEffects`.

## Implementation checkpoint (2026-05-03): frontend reminder action handling by kind

Implemented the frontend action-routing gate for typed reminder actions while keeping native deadline scheduling disabled:

- Added `reminder-action.util.ts` and spec coverage for task-time vs deadline tap/snooze action construction.
- Updated `ReminderModule` Android action subscriptions to pass `reminderKind` through to tap/snooze handlers.
- Updated iOS notification action handling to use `extra.reminderKind` with legacy `reminderType` fallback.
- Deadline snooze now updates `deadlineRemindAt` through `setDeadline` while preserving `deadlineDay` / `deadlineWithTime`.
- Deadline tap cleanup now clears `deadlineRemindAt` through `clearDeadlineReminder`; task-time behavior remains unchanged.

Validation evidence:

- `npm run checkFile src/app/features/reminder/reminder-action.util.ts` passed.
- `npm run checkFile src/app/features/reminder/reminder-action.util.spec.ts` passed.
- `npm run checkFile src/app/features/reminder/reminder.module.ts` passed.
- `npm run test:file src/app/features/reminder/reminder-action.util.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Update native stale-suppression/cancel behavior to distinguish `TASK_DEADLINE`.
2. Then enable `taskDeadline` scheduling in `MobileNotificationEffects`.
3. Add native/manual smoke notes for task-time + deadline reminders on Android/iOS.

## Implementation checkpoint (2026-05-03): native reminder stale/cancel identity

Implemented the Android background reminder-management gate for typed reminder identities:

- Added `ReminderKey(taskId, reminderType)` and explicit reminder type constants for `TASK`, `TASK_DEADLINE`, and `DUE_DATE`.
- Background sync scheduling now maps `deadlineRemindAt` to `TASK_DEADLINE` with native ID seed `taskId + '_deadline'`.
- Task-wide cancellation still cancels all native reminder variants.
- Reminder-only cancellation now targets the exact variant: `dismissReminderOnly` / `unscheduleTask` -> `TASK`; `clearDeadlineReminder` / `removeDeadline` -> `TASK_DEADLINE`.
- Alarm stale suppression now matches by exact `reminderType`, so task-time, deadline, and due-date-auto reminders do not suppress each other.

Validation evidence:

- `git diff --check` passed for the modified Android files.
- `cd android && ./gradlew :app:compileDebugKotlin` could not run because `JAVA_HOME` is unset and no `java` binary is available in PATH.

Next implementation-safe options:

1. Wire `TaskDeadlineReminderV2` into `MobileNotificationEffects` native scheduling/cancellation.
2. Run targeted `checkFile` for changed TypeScript and bundle tests for reminder/mobile notification specs.
3. Add manual Android/iOS smoke checklist for task-time + deadline reminders.

## Implementation checkpoint (2026-05-03): native deadline scheduling enabled

Enabled frontend mobile scheduling for deadline reminders after the action-routing and Android stale/cancel identity gates:

- `MobileNotificationEffects` now has a separate deadline scheduling effect over `selectAllTasksWithDeadlineReminder`.
- `TaskDeadlineReminderV2` is scheduled through `taskDeadlineReminderToNativePayload()`.
- Deadline native notification IDs use `nativeNotificationIdForTaskDeadline(taskId)`, seeded by `taskId + '_deadline'`.
- Removed deadline reminders are cancelled separately from task-time and due-date auto notifications.
- `CapacitorReminderService` carries `reminderKind` into iOS notification extras for action routing.
- Non-native behavior remains disabled for all mobile notification effects.

Validation evidence:

- `npm run checkFile src/app/features/mobile/store/mobile-notification.effects.ts` passed.
- `npm run checkFile src/app/features/mobile/store/mobile-notification.effects.spec.ts` passed.
- `npm run checkFile src/app/core/platform/capacitor-reminder.service.ts` passed.
- `npm run test:file src/app/features/mobile/store/mobile-notification.effects.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Execute `docs/tests/2026-05-03-native-reminder-smoke-checklist.md` on Android/iOS devices.
2. Verify Android Kotlin compile in a Java-enabled environment.
3. Continue Phase 0/1 parity hardening with reminder UI copy and native action semantics review.

## Implementation checkpoint (2026-05-03): native reminder smoke checklist

Created the manual smoke checklist for native reminder release hardening:

- Artifact: `docs/tests/2026-05-03-native-reminder-smoke-checklist.md`.
- Covers Android/iOS task-time reminder actions.
- Covers Android/iOS deadline reminder actions.
- Covers same-task task-time + deadline coexistence.
- Covers due-date-auto separation and Android SuperSync stale suppression by exact `reminderType`.
- Defines pass/fail evidence, stop conditions, and rollback path.

Validation evidence:

- Document path exists and is linked from the decision and development plan.

Next implementation-safe options:

1. Execute the checklist on Android/iOS devices.
2. Verify Android Kotlin compile in a Java-enabled environment.
3. Continue reminder UI copy/native action semantics review.

## Implementation checkpoint (2026-05-03): native reminder copy hardening

Hardened user-visible native reminder copy for iOS/Capacitor scheduling:

- Added `buildReminderNotificationBody(reminderType, title)`.
- iOS notification body now distinguishes task-time, deadline, and due-date reminders.
- Deadline local notifications show `Deadline reminder: <title>` and carry `reminderKind: TASK_DEADLINE` in extras.
- Android already has matching visible reminder type text in `ReminderNotificationHelper`.

Validation evidence:

- `npm run checkFile src/app/core/platform/capacitor-reminder.service.ts` passed.
- `npm run checkFile src/app/core/platform/capacitor-reminder.service.spec.ts` passed.
- `npm run test:file src/app/core/platform/capacitor-reminder.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Execute native smoke checklist on Android/iOS devices.
2. Verify Android Kotlin compile in a Java-enabled environment.
3. Review native action labels/Done semantics for deadline reminders if product wants more explicit copy.

## Implementation checkpoint (2026-05-03): native reminder action label hardening

Clarified native reminder completion action semantics while preserving behavior:

- Decision: notification `DONE` action means complete the task, including deadline reminder notifications.
- iOS/Capacitor action label now shows `Complete task` instead of generic `Done`.
- Android native reminder action label now shows `Complete task`.
- Snooze labels and action IDs remain unchanged for routing compatibility.
- Smoke checklist updated to capture the `Complete task` label in native evidence.

Validation evidence:

- `npm run checkFile src/app/core/platform/capacitor-notification.service.ts` passed.
- `npm run checkFile src/app/core/platform/capacitor-notification.service.spec.ts` passed.
- `git diff --check` passed for the Android reminder notification helper and edited TS files.
- `npm run test:file src/app/core/platform/capacitor-notification.service.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. Execute native smoke checklist on Android/iOS devices.
2. Verify Android Kotlin compile in a Java-enabled environment.
3. Continue Phase 1 parity hardening outside mobile reminders.

## Implementation checkpoint (2026-05-03): native smoke evidence template

Created the execution evidence template for native reminder smoke testing:

- Artifact: `docs/tests/results/2026-05-03-native-reminder-smoke-results-template.md`.
- Linked from `docs/tests/2026-05-03-native-reminder-smoke-checklist.md`.
- Captures environment, case-by-case pass/fail/blocked status, evidence links, stop-condition review, follow-ups, and final sign-off.

Validation evidence:

- Template path exists and is linked from checklist, decision, and development plan.

Next implementation-safe options:

1. Execute the smoke checklist using the results template on Android/iOS devices.
2. Verify Android Kotlin compile in a Java-enabled environment.
3. Continue Phase 1 parity hardening outside mobile reminders.

## Planning checkpoint (2026-05-03): Phase 1 local hardening backlog

Created a local-ready hardening backlog after mobile/native reminder work reached external environment gates:

- Artifact: `docs/plans/2026-05-03-phase-1-local-hardening-backlog.md`.
- Captures completed Phase 1 foundations, current environment blockers, and ranked local-ready slices.
- Recommended immediate next slice: Chinese parser policy for bare time expressions.

Validation evidence:

- Backlog artifact exists and references current blocker state: device smoke, Java compile, and Chrome/Karma.

Next implementation-safe options:

1. Implement/document Chinese parser policy for bare `5点` style expressions.
2. Then move to calendar parity design using schedule projection.
3. Keep native smoke/Android compile queued until environment is available.

## UI planning checkpoint (2026-05-03): TickTick-like interaction design

Created the desktop/web UI interaction design for shifting the task workflow toward a TickTick-like personal to-do mode:

- Artifact: `docs/design/ticktick-like-ui-interaction-design.md`.
- Audited current app shell, side nav, work view, task row, quick-add, and right detail panel.
- Confirmed the existing shell already supports a three-region layout: nav + center list + right detail.
- Defined first UI implementation slices:
  1. task row click/selection contract;
  2. task row density pass;
  3. inline center quick-add entry;
  4. navigation information architecture cleanup.
- Recommended immediate next task: Slice UI-1, task row click contract.

Validation evidence:

- Inspected `app.component.html`, `app.routes.ts`, `magic-side-nav`, `work-view`, `task-list`, `task`, `right-panel`, and `task-detail-panel` files.
- Design artifact exists and records file-level implementation targets plus acceptance criteria.

Next implementation-safe options:

1. Implement Slice UI-1: task row body click opens/selects right detail panel while preserving button-specific actions.
2. Then run a task row density SCSS/HTML pass using `docs/styling-guide.md`.
3. Then add inline center quick-add.

## 4. Phase 2: Core personal parity

Goal: close highest-value TickTick personal gaps.

### 2.1 NLP quick-add preview

Scope:

- Preview/correction UI.
- User setting for always preview vs auto-create when exact.
- Add Chinese examples and tests.

Validation:

- Component/service tests.
- Manual quick-add smoke on desktop/web.

### 2.2 Calendar parity improvements

Scope:

- Month/week/day/agenda consistency pass.
- Multi-week/multi-day improvements if not already complete.
- Drag schedule/duration polish.
- External event distinction.

Validation:

- Targeted schedule/planner tests.
- Manual drag/drop smoke.

### 2.3 Persistent and daily planning reminders

Scope:

- Constant reminder option.
- Snooze/complete controls where supported.
- Daily planning notification and configuration.

Validation:

- Reminder scheduling tests.
- Desktop notification manual verification.

### 2.4 Eisenhower Matrix MVP

Scope:

- Matrix board/view entry.
- Default and configurable quadrant rules.
- Rule editor UI.
- Drag mutation behavior for supported rules.

Validation:

- Rule classification tests.
- Board drag/drop smoke.

### 2.5 Habit upgrade MVP

Scope:

- Habit facade over simple counters.
- Cadence/goal/reminder fields.
- Streak and heatmap stats.
- Today/habit page check-in flow.

Validation:

- Habit calculation tests.
- Migration/compatibility tests.

### 2.6 Countdown MVP

Scope:

- Countdown entity/page.
- Yearly repeat.
- Optional task deadline link.
- Today/calendar projection.

Validation:

- Countdown calculation tests.
- Backup/export coverage.

## 5. Phase 3: Advanced planning and ambient access

Goal: improve power-user planning and fast access.

### 3.1 Timeline/light-Gantt

Scope:

- Timeline page/view for project/tag/filter.
- Task bars from schedule projection.
- Drag start/end/duration.
- No dependencies in MVP.

Validation:

- Drag calculation tests.
- Manual project timeline smoke.

### 3.2 Mobile widgets

Scope:

- Android Today/Inbox widget first.
- Habit and Countdown widgets next.
- iOS feasibility spike and implementation if feasible.

Validation:

- Native build smoke.
- Manual widget add/check-off/quick-add flow.

### 3.3 Voice capture

Scope:

- Browser/mobile speech-to-text adapter where platform supports it.
- Feed transcript to capture parser.
- Privacy/offline limitations surfaced in UI.

Validation:

- Adapter mocks.
- Manual platform smoke.

### 3.4 Notes parity and sticky notes

Scope:

- Note linking to task/project/tag.
- Unified search result typing.
- Electron sticky note window.

Validation:

- Note link/search tests.
- Electron manual sticky window smoke.

## 6. Phase 4: Personalization and import/export

Goal: complete migration, polish, and consumer-grade UX.

### 4.1 Themes and list backgrounds

Scope:

- Built-in theme presets.
- Project/tag/list visual accents or backgrounds.
- Accessibility contrast guardrails.

Validation:

- Style guide compliance.
- Visual smoke and contrast checks.

### 4.2 TickTick import

Scope:

- Import mapper for personal data.
- Import report.
- Unsupported field preservation where practical.

Validation:

- Fixture-based import tests.
- Manual import of representative export.

### 4.3 Provider/plugin integrations

Scope:

- Browser capture path.
- Email-to-task via user IMAP/plugin if approved.
- Email reminders via user SMTP/plugin if approved.
- URL scheme/deep links.

Validation:

- Provider contract tests.
- Security/privacy review for credentials.

## 7. Cross-cutting workstream

Every phase includes:

- Data model validation and migrations.
- Sync/op-log replay safety checks.
- Import/export/backup coverage for new durable entities.
- Translation keys in `en.json` only unless localization task is explicit.
- `npm run checkFile <filepath>` for changed TypeScript/SCSS.
- Targeted tests first, broader lint/typecheck/build before milestone completion.

## 8. Milestone order recommendation

1. Phase 0 decisions.
2. Schedule projection foundation.
3. Reminder foundation.
4. Capture parser foundation.
5. Calendar parity + NLP preview.
6. Matrix + Habit + Countdown.
7. Timeline.
8. Widgets + voice.
9. Notes/sticky + personalization.
10. TickTick import + provider integrations.

## 9. Known risks

- Calendar/Timeline/Reminder date fields may conflict without shared projection.
- Habit migration may be larger than expected if simple-counter semantics diverge.
- Mobile widgets and location reminders require native platform work and permission UX.
- Email features can violate local-first constraints unless plugin/provider-only.
- Theme/background personalization can hurt accessibility without contrast rules.

## 10. Stop condition for the initiative

The initiative is complete when:

- All in-scope personal parity requirements have implementation tickets or are explicitly deferred.
- Core flows are covered by unit/component/E2E/manual verification evidence.
- New durable data is synced, exported, imported, and migrated safely.
- Platform support matrix is documented.
- Collaboration remains explicitly out of scope unless product positioning changes.

## Implementation checkpoint (2026-05-03): UI-1 task row click contract

Implemented the first TickTick-like UI interaction slice:

- Task row first-line/body click now explicitly opens/selects the task detail panel via `openTaskDetailFromRow()`.
- Interactive child targets are guarded so button/input/link/title clicks do not accidentally open the row detail path.
- Schedule, deadline, attachment, estimate, and detail-toggle actions now stop row-open propagation while preserving their existing behavior.
- Title-area click delegates to the same row-open contract, while direct `task-title` editing remains protected.
- Added `task-row-click-contract.spec.ts` to document the expected row-body vs interactive-child behavior.

Validation evidence:

- `npm run checkFile src/app/features/tasks/task/task.component.ts` passed.
- `npm run checkFile src/app/features/tasks/task/task.component.html` passed.
- `npm run checkFile src/app/features/tasks/task/task-row-click-contract.spec.ts` passed.
- `npm run test:file src/app/features/tasks/task/task-row-click-contract.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. UI-2 task row density pass using `docs/styling-guide.md` before SCSS edits.
2. UI-3 inline center quick-add entry.
3. Browser/manual smoke once a Chrome runner is available.

## Implementation checkpoint (2026-05-03): UI-2 task row density pass

Implemented the second TickTick-like UI interaction slice as a conservative SCSS-only density pass:

- Task row first line is now vertically centered with a small gap so the scan path reads as completion circle -> title -> compact metadata/actions.
- Title area now aligns left and centers title/tag stack vertically.
- Right-side controls are vertically centered and use the small bar-height token for a more compact row rhythm.
- Time/estimate metadata is visually de-emphasized by default and becomes fully visible on hover/selected/current task.
- Attachment/detail buttons are muted when the row is idle, keeping due/deadline/title information more prominent.
- No controls or task behavior were removed.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/features/tasks/task/task.component.scss` passed.

Known validation gap:

- Browser/pixel smoke is still queued until a Chrome/dev-server environment is available.

Next implementation-safe options:

1. UI-3 inline center quick-add entry.
2. UI-4 navigation information architecture cleanup.
3. Browser/manual visual review once available.

## Implementation checkpoint (2026-05-03): UI-3 inline center quick-add

Implemented the third TickTick-like UI interaction slice:

- Added an inline `add-task-bar` inside the center `work-view` task list card, directly above the scrollable task list.
- Reused the existing `AddTaskBarComponent`, parser, quick-add preview, and submit gating instead of duplicating capture logic.
- Kept the global add-task bar available for shortcuts/overlay use.
- Inline task creation now reuses the same post-add focus/scroll behavior as the global add path through `LayoutService.setPendingFocusTaskId()` and `scrollToNewTask()`.
- Added light card styling for the inline add container using existing design tokens.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes in this UI track.
- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.
- `npm run test:file src/app/features/work-view/work-view.component.spec.ts` built the browser bundle successfully but could not launch Karma because the environment has no Chrome binary and `CHROME_BIN` is unset.

Next implementation-safe options:

1. UI-4 navigation information architecture cleanup.
2. Browser/manual smoke for inline add once Chrome/dev-server is available.
3. Visual refinement of inline add spacing after screenshot review.

## Implementation checkpoint (2026-05-03): UI-4 navigation IA cleanup

Implemented the fourth TickTick-like UI interaction slice:

- Reordered generated sidebar config in `MagicNavConfigService` toward a personal to-do IA.
- Top section is now Today/Inbox work contexts plus Planned/Upcoming, Planner, Calendar/Schedule, Search, and Habits.
- Projects and Tags remain immediately reachable after the primary personal entry points.
- Boards and plugins were preserved but moved below Projects/Tags as secondary/advanced app entries.
- Help and Settings remain at the bottom.

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/magic-nav-config.service.ts` passed.

Next implementation-safe options:

1. Add a lightweight unit/spec guard for nav item ordering if test harness cost is acceptable.
2. Start UI-5 right-detail density pass.
3. Run browser/manual sidebar smoke once a Chrome/dev-server environment is available.

## Implementation checkpoint (2026-05-03): UI-5 right detail density pass

Implemented the fifth TickTick-like UI interaction slice:

- Reordered right-detail visual hierarchy through explicit item classes instead of deleting features.
- The panel now prioritizes title, due/schedule, deadline, repeat, and tags before heavier content/advanced fields.
- Subtasks, notes, attachments, parent context, and time estimate remain available.
- Detail rows use a denser rhythm based on existing design tokens.
- Edit buttons now reserve stable space and fade in on hover/focus, reducing row layout shift.
- Removed the hardcoded red textarea border in favor of the primary palette token.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/features/tasks/task-detail-panel/task-detail-panel.component.html` passed.
- `npm run checkFile src/app/features/tasks/task-detail-panel/task-detail-panel.component.scss` passed.
- `npm run checkFile src/app/features/tasks/task-detail-panel/task-additional-info-item/task-detail-item.component.scss` passed.

Next implementation-safe options:

1. Add a focused visual/order regression spec for detail item ordering if the current Angular test setup is practical.
2. Start UI-6 lightweight date/reminder popover polish using existing schedule/deadline dialogs as the baseline.
3. Run browser/manual right-panel smoke once a Chrome/dev-server environment is available.

## Implementation checkpoint (2026-05-03): UI-6 date/deadline preset chips

Implemented the sixth TickTick-like UI interaction slice:

- Converted schedule dialog quick-access controls from icon-only buttons to labeled preset chips.
- Converted deadline dialog quick-access controls from icon-only buttons to labeled preset chips.
- Preserved existing Today/Tomorrow/Next Week/Next Month behavior and existing submit/remove flows.
- Kept tooltips while making the core choices visible without hover.
- Removed unused `MatIconButton` imports after switching to `mat-button`.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/features/planner/dialog-schedule-task/dialog-schedule-task.component.html` passed.
- `npm run checkFile src/app/features/planner/dialog-schedule-task/dialog-schedule-task.component.scss` passed.
- `npm run checkFile src/app/features/planner/dialog-schedule-task/dialog-schedule-task.component.ts` passed.
- `npm run checkFile src/app/features/tasks/dialog-deadline/dialog-deadline.component.html` passed.
- `npm run checkFile src/app/features/tasks/dialog-deadline/dialog-deadline.component.scss` passed.
- `npm run checkFile src/app/features/tasks/dialog-deadline/dialog-deadline.component.ts` passed.

Next implementation-safe options:

1. Extract shared preset-chip styles for schedule/deadline dialogs if another date dialog adopts the same pattern.
2. Add visual/browser smoke for schedule and deadline dialogs once Chrome/dev-server is available.
3. Start UI-7 task row metadata chips for priority/tag/project readability.

## Implementation checkpoint (2026-05-03): UI-7 task row metadata chip readability

Implemented the seventh TickTick-like UI interaction slice:

- Improved task-row metadata readability without changing task behavior.
- Tag/project/repeat chips now have a subtle pill background and border in task rows.
- Parent task context now uses the same muted chip language.
- Schedule and deadline badges are easier to scan through clearer surface, border, and font weight.
- No functionality was removed from task rows or metadata controls.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/features/tasks/task/task.component.scss` passed.

Next implementation-safe options:

1. Run browser/manual task-list visual smoke once Chrome/dev-server is available.
2. Start UI-8 empty-state and list-section polish for Today/Inbox views.
3. Add a visual regression/screenshot baseline after the UI shell stabilizes.

## Implementation checkpoint (2026-05-03): UI-8 Today/Inbox empty state and section polish

Implemented the eighth TickTick-like UI interaction slice:

- Added a count-aware `待办 / 进行中` section heading above the active task list.
- Kept the heading hidden when there are no open tasks so the empty state remains focused.
- Improved the Todo empty-state surface with a dashed card treatment.
- Aligned collapsible section headers inside the Todo card with the surrounding card spacing.
- No task-list behavior, custom grouping, drag/drop, or sorting logic was changed.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.

Next implementation-safe options:

1. Run browser/manual Today/Inbox visual smoke once Chrome/dev-server is available.
2. Start UI-9 mobile/compact sidebar-bottom-nav parity review.
3. Begin a cleanup pass to replace newly introduced hardcoded Chinese UI copy with `T` translation keys in `en.json` only.

## Implementation checkpoint (2026-05-03): UI-9 mobile/compact Todo navigation

Implemented the ninth TickTick-like UI interaction slice:

- Added readable labels to mobile bottom navigation icons for Today, Planner, Panels, and Menu.
- Preserved existing mobile routes/actions and active route highlighting.
- Adjusted mobile nav button sizing so labels can fit in the existing five-item layout.
- Tightened small-screen Todo home spacing and metric grid density.
- No routing, side panel, add-task, or menu behavior was changed.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/core-ui/mobile-bottom-nav/mobile-bottom-nav.component.html` passed.
- `npm run checkFile src/app/core-ui/mobile-bottom-nav/mobile-bottom-nav.component.scss` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.

Next implementation-safe options:

1. Run mobile/browser smoke once a dev-server visual environment is available.
2. Start UI-10 translation cleanup for the newly added Todo-mode Chinese copy.
3. Start a screenshot/visual-regression baseline for desktop and mobile Todo shells.

## Implementation checkpoint (2026-05-03): UI-10 Todo copy translation cleanup

Implemented the tenth TickTick-like UI interaction slice:

- Replaced the most common Todo-mode hardcoded labels with existing `T` translation keys.
- Avoided adding new keys because the workspace has `src/assets/i18n/zh.json` but no editable `en.json`, while project guidance says new translation keys should be added to `en.json` only.
- Preserved behavior and layout; this was a template-only cleanup.

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.

Remaining i18n gap:

- Longer Chinese helper/example strings still need dedicated keys once the English baseline translation file/key policy is available.

Next implementation-safe options:

1. Start UI-11 visual smoke/checklist preparation for desktop and mobile Todo shells.
2. Create a dedicated i18n backlog item for the remaining Todo helper/example copy.
3. Start a CSS simplification pass after visual smoke confirms the UI direction.

## Implementation checkpoint (2026-05-03): UI-11 Todo shell visual smoke checklist

Implemented the eleventh TickTick-like UI interaction slice as a QA readiness artifact:

- Created `docs/tests/2026-05-03-todo-shell-visual-smoke-checklist.md`.
- Consolidated UI-1 through UI-10 into a manual visual smoke plan.
- Covered desktop, mobile/compact, schedule/deadline dialogs, translation cleanup, and regression checks.
- Added explicit pass/fail criteria and a results template.

Validation evidence:

- Documentation-only checkpoint; no `checkFile` run required because no TS/SCSS/HTML files were changed.

Next implementation-safe options:

1. Launch local Electron or web dev server and execute the checklist.
2. Record visual smoke results under `docs/tests/results/`.
3. Fix any checklist failures before continuing to additional UI polish.

## Implementation checkpoint (2026-05-03): UI-12 Todo shell visual smoke execution

Executed the UI-11 visual smoke checklist against a live local web dev server:

- Started Angular dev server on `127.0.0.1:4300` because port 4200 was already in use.
- Installed Playwright Chromium/Chrome for Testing in the local Playwright environment when the browser binary was missing.
- Completed desktop Todo shell, right detail panel, schedule dialog, deadline dialog, and 390px mobile viewport smoke checks.
- Captured screenshot artifacts under `output/playwright/`.
- Recorded detailed results in `docs/tests/results/2026-05-03-todo-shell-visual-smoke-results.md`.

Validation evidence:

- Dev server compiled successfully and served `http://127.0.0.1:4300/#/tag/TODAY/tasks`.
- Desktop screenshots: `todo-shell-desktop.png`, `todo-shell-desktop-detail.png`, `todo-shell-schedule-dialog.png`, `todo-shell-deadline-dialog.png`.
- Mobile screenshot: `todo-shell-mobile.png` at 390x844.

Result:

- Overall: partial pass, no blocker for continuing UI iteration.
- Follow-up: recheck/fix row-body click detail-open behavior because the automated click targeted inline title editing; keyboard shortcut `i` opened detail successfully.
- Caveat: simple Todo onboarding preset hides some optional routes, so full-feature navigation visibility should be rechecked with those feature flags enabled.

Next implementation-safe options:

1. UI-13: recheck/fix row-body click so non-control row areas reliably open detail without stealing title-edit focus.
2. Re-run a focused smoke for full-feature navigation visibility outside the simple Todo preset.
3. Start remaining Todo helper-copy i18n backlog after confirming the English baseline translation file policy.

## Implementation checkpoint (2026-05-03): UI-13 row/title click boundary fix

Fixed the focused interaction risk discovered by UI-12 visual smoke:

- Task title text in an unselected list row is now readonly, so the first click on title text opens/selects the task detail panel instead of immediately entering inline edit.
- Once the row is selected, the same title becomes editable again, so a second click preserves the existing inline title edit flow.
- Row-open logic now avoids dispatching duplicate selection for an already selected task, preventing accidental select/unselect toggles.
- Title-bar click handling now stops propagation after opening the row so nested title-area clicks do not trigger duplicate row handlers.
- Updated `task-row-click-contract.spec.ts` with readonly-title and already-selected row guard coverage.

Validation evidence:

- `npm run checkFile src/app/features/tasks/task/task.component.ts` passed.
- `npm run checkFile src/app/features/tasks/task/task.component.html` passed.
- `npm run checkFile src/app/features/tasks/task/task-row-click-contract.spec.ts` passed.
- `npm run test:file src/app/features/tasks/task/task-row-click-contract.spec.ts` built successfully, then Karma failed to launch because no Chrome binary is configured and `CHROME_BIN` is unset.
- Playwright smoke recheck passed: unselected title click opened the right detail panel; selected title second click focused inline title editing.
- Screenshot artifact: `output/playwright/todo-shell-row-title-opens-detail-after-fix.png`.

Next implementation-safe options:

1. Re-run mobile focused row-title smoke for the same first-click-open / second-click-edit behavior.
2. Recheck full-feature navigation visibility using the production/productivity onboarding preset instead of simple Todo mode.
3. Continue with remaining Todo helper-copy i18n backlog once the English baseline translation file policy is available.

## Implementation checkpoint (2026-05-03): UI-14 desktop side nav visual foundation

Started applying the desktop reference screenshots from `docs/design/` by aligning the persistent left navigation rail:

- Changed the side nav from a raised card-like rail to a quieter light canvas rail.
- Reduced visual weight: removed heavy shadow, tightened brand spacing, and made rows denser.
- Adjusted active nav state to a light selected row with teal icon emphasis instead of high-contrast dark fill.
- Restyled task counts as small circular badges similar to the reference.
- Kept all existing nav routes, click behavior, drag behavior, feature flags, and tree data intact.

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.scss` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss` passed.
- Playwright screenshot captured: `output/playwright/desktop-side-nav-reference-pass.png`.

Next implementation-safe options:

1. Add/restyle the side-nav search/header action area to match the reference screenshots.
2. Start Day Todo desktop flattening: date strip + top quick-add + full-canvas task list.
3. Continue side-nav section polish for category/tag headings and bottom done/trash actions.

## Implementation checkpoint (2026-05-03): UI-15 desktop side nav search/header actions

Continued the desktop reference side-nav work by adding the top search and action area visible in the design screenshots:

- Added compact header actions next to the app title.
- Added a side-nav search entry under the title area, using the existing `F.SEARCH_BAR.PLACEHOLDER` translation key.
- Wired the search entry to the existing `/search` route rather than introducing a new search implementation.
- Added a header overflow menu with existing search, sync-now, and settings actions.
- Guarded sync action behind `SyncWrapperService.isEnabledAndReady$` so it does not call sync without a configured provider.

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.scss` passed.
- Playwright screenshot captured: `output/playwright/desktop-side-nav-search-actions-pass.png`.
- Playwright interaction smoke passed: clicking the side-nav search entry navigated to `/#/search` and focused the existing search input.

Next implementation-safe options:

1. Start Day Todo desktop flattening: date strip + top quick-add + full-canvas task list.
2. Polish side-nav category/tag headings and bottom done/trash actions.
3. Rework Schedule Overview month grid density to match the reference calendar screenshots.

## Implementation checkpoint (2026-05-03): UI-16 Day Todo desktop flat shell first pass

Started the Day Todo desktop flattening work requested by the reference screenshots:

- Added a compact desktop date strip above the task input area.
- Moved quick-add into the top work-canvas area so it behaves like the reference's primary creation surface.
- Removed the visible card-heavy metric/dashboard treatment from the main Day Todo path.
- Hid the right helper card column for this pass to recover the large quiet desktop canvas shown in the design.
- Flattened the task-list surface and nudged selected/current task rows toward a pale teal full-row band.
- Preserved existing task list, add-task, grouping, overdue/later/done, and finish-day behavior.

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.
- Playwright screenshot captured: `output/playwright/day-todo-desktop-flat-first-pass.png`.

Next implementation-safe options:

1. Reduce the Day Todo empty state to match the sparse reference canvas.
2. Add functional date-strip navigation or explicitly scope it as visual-only until schedule/day routing is designed.
3. Align the right task detail drawer with the reference once a task is selected.
4. Start bottom focus/timer bar visual alignment as a global desktop shell slice.

## Implementation checkpoint (2026-05-03): UI-17 Day Todo sparse empty canvas

Continued the desktop Day Todo reference alignment by reducing the empty state:

- Removed task suggestion chips and explanatory helper copy from the empty canvas.
- Removed the empty-state add-more button so the top quick-add remains the primary entry point.
- Converted the previous centered dashed empty card into a small quiet inline prompt near the top of the list area.
- Preserved existing add-task behavior and no-task detection.

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.
- Playwright screenshot captured: `output/playwright/day-todo-desktop-empty-canvas-pass.png`.

Next implementation-safe options:

1. Align the right task detail drawer with the reference screenshot.
2. Add the bottom desktop focus/timer bar visual shell.
3. Make date-strip navigation functional or explicitly park it behind a design decision.

## Implementation checkpoint (2026-05-03): UI-18 right task detail drawer visual alignment

Continued the desktop reference alignment by lightening the selected-task detail drawer:

- Changed the right panel into a simple white drawer with a subtle left divider.
- Flattened task detail rows from card-like blocks into divider-separated rows.
- Reduced title-section chrome and made labels/icons quieter.
- Preserved existing task detail editing, schedule/deadline/repeat/tag/subtask/note behavior.

Validation evidence:

- `npm run checkFile src/app/features/tasks/task-detail-panel/task-detail-panel.component.scss` passed.
- `npm run checkFile src/app/features/tasks/task-detail-panel/task-additional-info-item/task-detail-item.component.scss` passed.
- Playwright smoke opened `/#/tag/TODAY/tasks`, dismissed onboarding with the simple todo preset, created a task, selected it, and captured `output/playwright/right-detail-desktop-reference-pass.png`.
- Console errors observed during the smoke were optional built-in plugin manifest 404s that are logged by the app as skipped optional plugins; no blocker was observed on the edited detail-drawer path.

Next implementation-safe options:

1. Add the bottom desktop focus/timer bar visual shell.
2. Make date-strip navigation functional or park it behind a design decision.
3. Add a dedicated detail-drawer bottom action row if we want to more closely match the reference screenshot.

## Implementation checkpoint (2026-05-03): UI-19 desktop bottom focus/status bar shell

Continued the desktop design-file alignment by turning the existing desktop header action strip into a bottom status/action bar:

- Reordered the desktop shell so route content renders above the action/status strip.
- Kept existing play/focus/add/sync/panel controls as the single source of behavior.
- Restyled the strip as a light bottom bar with a subtle top divider and lower button chrome.
- Preserved mobile bottom-nav behavior and avoided new timer state or duplicate action logic.

Validation evidence:

- `npm run checkFile src/app/app.component.scss` passed.
- `npm run checkFile src/app/core-ui/main-header/main-header.component.scss` passed.
- Playwright smoke captured `output/playwright/desktop-bottom-focus-bar-clean-pass.png`.

Next implementation-safe options:

1. Make date-strip navigation functional or explicitly park it behind a design decision.
2. Split the bottom status bar into a dedicated desktop component once the target controls are finalized.
3. Polish schedule/month view density to match the calendar screenshots in `docs/design/`.

## Implementation checkpoint (2026-05-03): UI-20 desktop date-strip navigation

Continued the Day Todo desktop shell by making the date strip interactive:

- Added selected-date state from route query param `date=YYYY-MM-DD`.
- Wired previous/next arrows and day buttons to update the selected date.
- Updated the strip labels and selected-day highlight from that selected date.
- Kept task storage and Today virtual-tag membership unchanged for this slice.

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.
- Playwright smoke clicked next date and observed URL `/#/tag/TODAY/tasks?date=2026-05-04` with label `5月4日周一`.
- Screenshot: `output/playwright/desktop-date-strip-navigation-pass.png`.

Next implementation-safe options:

1. Design/implement future-day task projection so selected dates can show that day's due tasks.
2. Make quick-add default due date follow the selected date when not on logical today.
3. Polish schedule/month view density to match the calendar screenshots in `docs/design/`.

## Implementation checkpoint (2026-05-03): UI-21 selected-date task projection

Made the selected desktop date useful for the task list:

- When the Today route has `date=YYYY-MM-DD`, the list projects tasks due on that selected day.
- The projection matches date-only `dueDay` and timed `dueWithTime` tasks.
- Top quick-add now passes `planForDay` from the selected date, so future-date additions default to that date.
- Today-specific overdue/later/repeat/finish-day panels are hidden in non-today projections to keep the view scoped.

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- Playwright smoke added `未来日期投影测试` from `/#/tag/TODAY/tasks?date=2026-05-04`; task appeared in the list and console payload showed `dueDay: 2026-05-04`.
- Screenshot: `output/playwright/desktop-date-projection-task-list-pass.png`.

Next implementation-safe options:

1. Polish projected-date empty/copy labels so they say “该日无任务” rather than generic Today wording.
2. Add projected-date sorting/ordering behavior if needed.
3. Polish schedule/month view density to match the calendar screenshots in `docs/design/`.

## Implementation checkpoint (2026-05-03): UI-22 projected-date copy cleanup

Polished selected-date projection copy after UI-21:

- Future-date empty states now include the selected date label.
- Progress, current-view, new-task, and summary helper text now derive from the selected date instead of static “today” wording.
- No task/projection/storage behavior changed.

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- Playwright smoke verified `/#/tag/TODAY/tasks?date=2026-05-05` shows `5月5日周二 · 没有计划任务`.
- Screenshot: `output/playwright/desktop-date-projection-copy-pass.png`.

Next implementation-safe options:

1. Add projected-date ordering/sorting behavior for future-day lists.
2. Polish schedule/month view density to match the calendar screenshots in `docs/design/`.
3. Continue desktop settings/dialog visual alignment from the reference screenshots.

## Implementation checkpoint (2026-05-03): UI-23 schedule month reference shell first pass

Reset the visual work from Day Todo incremental edits to the 145833 month schedule reference:

- Schedule now defaults to month view when no persisted view preference exists.
- The schedule header was reshaped into a wide command input plus right-side controls/month navigation.
- The month grid now fills the desktop route canvas with flat cells and lighter event rows.
- Existing schedule services/events/navigation remain intact.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule/schedule.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.scss` passed.
- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.scss` passed.
- `npm run checkFile src/app/features/schedule/schedule-event/schedule-event.component.scss` passed.
- Local frontend restarted at `http://127.0.0.1:4300/` after connection refused.
- Playwright screenshot: `output/playwright/schedule-month-reference-shell-clean-pass.png`.

Next implementation-safe options:

1. Align left navigation taxonomy/icons/count badges exactly to the 145833 reference.
2. Seed or create schedule tasks in smoke data to tune event-row density against the reference.
3. Rebuild the bottom pomodoro/status bar to match the reference instead of the existing global action strip.

## Implementation checkpoint (2026-05-03): UI-24 side navigation reference taxonomy

Aligned the desktop left navigation with the 145833 design reference:

- Brand/search/header actions now resemble the reference sidebar.
- Primary nav now shows `Day Todo`, `最近待办`, `日程概览`, `待办箱`, `数据复盘`.
- `分类` and `标签` replaced the previous project/tag section labels.
- Bottom visible actions now target `已达成` and `回收站`.
- Default desktop nav width is 216px, matching the reference layout more closely.

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/magic-nav-config.service.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.scss` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss` passed.
- Playwright screenshot: `output/playwright/side-nav-reference-taxonomy-pass-clean.png`.

Next implementation-safe options:

1. Populate/reference-seed category, tag, count, and schedule-event density so visual comparison is meaningful.
2. Replace the remaining `计划` app header and bottom action strip with the reference schedule/pomodoro/status shell.
3. Add a real `回收站` route/model if we want the visual nav item to become functional rather than a placeholder.

## Implementation checkpoint (2026-05-03): UI-25 schedule title and inbox badge refinement

Tightened the previous navigation pass:

- Changed the schedule page label from `计划` to `日程概览`.
- Restored the `待办箱` task count by letting work-context nav items use an optional display-label override.
- Kept the implementation small and reused existing work-context counting logic.

Validation evidence:

- `npm run checkFile src/app/core-ui/main-header/page-title/page-title.component.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-nav-config.service.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.html` passed.
- Playwright screenshot: `output/playwright/schedule-nav-title-inbox-count-clean-pass.png`.

Next implementation-safe options:

1. Replace the remaining bottom global action controls with a reference-like status/pomodoro strip.
2. Add reference fixture data for category/tag/event density and tune spacing/colors against the design screenshot.
3. Convert hardcoded Chinese reference labels into proper translation keys once the target locale file policy is clarified for this fork.

## Implementation checkpoint (2026-05-03): UI-26 all-tags structural entry

Improved the sidebar structure without fake data seeding:

- Added a `leadingItems` capability for tree sections.
- Added `所有标签` under `标签` as a static reference entry.
- Suppressed empty tree rendering when there are no real nodes.

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.model.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-nav-config.service.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-list/nav-list-tree.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-list/nav-list-tree.component.scss` passed.
- Playwright screenshot: `output/playwright/side-nav-all-tags-entry-clean-pass.png`.

Next implementation-safe options:

1. Add a real all-tags page/route instead of routing `所有标签` to search.
2. Add reference fixture data or importable demo data for category/tag/event density visual QA.
3. Tune category/tag icons into colored-dot rows to match the reference taxonomy.

## Implementation checkpoint (2026-05-03): UI-27 taxonomy color-dot styling readiness

Moved category/tag rows toward the design screenshot's colored-dot taxonomy style:

- Real colored project/tag rows now display compact dots.
- System rows such as `待办箱` keep normal icons and counts.
- Active/hover states no longer overwrite colored dots.

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss` passed.
- Playwright screenshot: `output/playwright/side-nav-taxonomy-dot-style-ready-pass.png`.

Next implementation-safe options:

1. Add reference/demo data for category/tag/event density so dot styling can be visually verified against the design.
2. Build a real `所有标签` page/route instead of using the search-page placeholder.
3. Start replacing the remaining bottom action controls with the reference status/pomodoro strip.

## Implementation checkpoint (2026-05-03): UI-28 schedule reference focus footer

Replaced the schedule desktop bottom header with a reference-style pomodoro/status footer:

- Left: `待开始` and today's pomodoro harvest count.
- Center: configured/active pomodoro time and `白噪音` placeholder.
- Right: `番茄专注` button that opens the existing focus overlay.
- Scoped to desktop `/schedule`; other routes retain existing header controls.

Validation evidence:

- `npm run checkFile src/app/core-ui/main-header/main-header.component.html` passed.
- `npm run checkFile src/app/core-ui/main-header/main-header.component.ts` passed.
- `npm run checkFile src/app/core-ui/main-header/main-header.component.scss` passed.
- Playwright screenshot: `output/playwright/schedule-reference-focus-footer-pass.png`.

Next implementation-safe options:

1. Implement real white-noise picker/action for the footer.
2. Wire `番茄专注` to start a pomodoro session directly when that flow is accepted.
3. Add reference/demo data for calendar event density so the center grid can be tuned against the screenshot.

## Implementation checkpoint (2026-05-03): UI-29 schedule month title format

Polished the schedule header month selector:

- Changed month title to `yyyy 年 M月`.
- Added a calendar icon inside the month selector for month view.
- Left week-view formatting unchanged.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule/schedule.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.scss` passed.
- Playwright screenshot: `output/playwright/schedule-month-title-reference-pass.png`.

Next implementation-safe options:

1. Add a true month picker dropdown for the header.
2. Add reference/demo data for calendar event density.
3. Add lunar/secondary date labels to month cells if we decide to match Chinese calendar details.

## Implementation checkpoint (2026-05-03): UI-30 schedule month secondary lunar labels

Added Chinese-calendar secondary labels to the schedule month grid, matching the small muted date details visible in the desktop reference screenshot.

- Month cells now show Gregorian day number plus a secondary lunar label.
- Lunar day labels are generated through built-in browser `Intl` support, avoiding a new dependency.
- Lunar month rollover days show the month label, e.g. `四月`; normal days show compact labels such as `初二`, `十七`, `廿一`.
- Extra-small layouts hide the secondary label to preserve density.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.scss` passed.
- Playwright snapshot confirmed `2026 年 5月` plus `十七`, `廿一`, `四月`, and `初二` in the rendered grid.
- Playwright screenshot: `output/playwright/schedule-month-lunar-secondary-pass.png`.

Next implementation-safe options:

1. Add reference/demo schedule events to tune dense gray event-row rendering against the 145833 screenshot.
2. Add holiday/festival labels if exact TickTick-style calendar semantics are required.
3. Implement the month selector dropdown instead of previous/next-only navigation.

## Implementation checkpoint (2026-05-03): UI-31 schedule month selector menu

Made the schedule month title interactive, bringing the header closer to the design reference and improving calendar navigation.

- The month title is now a button with calendar icon, `yyyy 年 M月`, and dropdown caret.
- The dropdown offers `回到本月` and the next 12 month options.
- Active month is indicated with a checked radio icon.
- Selecting a future month jumps the visible grid to that month; selecting the current month resets to today/current-month mode.
- Week view keeps its existing range title and behavior.

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule/schedule.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.scss` passed.
- Local frontend rebuilt successfully on `http://127.0.0.1:4300/`.
- Playwright snapshot confirmed `选择月份`, `回到本月`, active `2026 年 5月`, and option `2026 年 6月`.
- Playwright smoke confirmed selecting `2026 年 6月` changes the header to `2026 年 6月`.
- Screenshot: `output/playwright/schedule-month-selector-menu-pass.png`.

Next implementation-safe options:

1. Add a full year/month picker if TickTick parity requires deeper date navigation.
2. Add holiday/festival labels on top of the lunar secondary labels.
3. Add reference/demo schedule data to tune event-row density visually.
