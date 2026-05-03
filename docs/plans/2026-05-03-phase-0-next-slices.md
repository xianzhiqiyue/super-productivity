# Phase 0 Next Slices: TickTick Personal Parity

Status: ready for discovery  
Date: 2026-05-03  
Parent plan: `docs/plans/2026-05-03-ticktick-personal-parity-development-plan.md`

## Slice A: Schedule Projection API audit

Status: completed as draft audit on 2026-05-03. See `docs/architecture/2026-05-03-schedule-projection-api-audit.md`.

SOP lane: Lane 0 discovery, likely Lane 3 implementation later.

Goal:

- Identify exact current selectors/services used by `schedule`, `planner`, repeat tasks, due dates, calendar integration, and Today/Upcoming.
- Propose the smallest API for shared schedule projection.

Inspect:

- `src/app/features/schedule/`
- `src/app/features/planner/`
- `src/app/features/task-repeat-cfg/`
- `src/app/features/calendar-integration/`
- `src/app/features/tasks/store/`
- `src/app/features/work-context/store/`
- `src/app/core/date/` or current `DateService` location

Output:

- Concrete files and selectors to reuse.
- Proposed API type names and location.
- Migration plan: consumers to switch first.
- Test cases for task/repeat/calendar/time-zone projection.

Definition of done:

- Enough evidence to implement foundation slice 1.1 without further broad repo audit.

## Slice B: Capture parser integration audit

Status: completed as draft audit on 2026-05-03. See `docs/architecture/2026-05-03-capture-parser-integration-audit.md`.

SOP lane: Lane 0 discovery, likely Lane 2 implementation later.

Goal:

- Map current quick-add, shortcut, and short-syntax code.
- Define where `CaptureCommand -> ParsedTaskDraft -> preview -> task action` should integrate.

Inspect:

- `src/app/features/tasks/add-task-bar/`
- `src/app/features/tasks/task-shortcut.service.ts`
- task create actions/reducers/services
- config/keyboard shortcut code
- any existing short syntax parser utilities

Output:

- Current parser behavior and gaps.
- Proposed facade path.
- Draft `ParsedTaskDraft` fields.
- Chinese/English test fixture list.

Definition of done:

- Parser facade can be implemented behind existing add-task flow with low UI risk.

## Slice C: Reminder model/effects audit

Status: completed as draft audit on 2026-05-03. See `docs/architecture/2026-05-03-reminder-model-effects-audit.md`.

SOP lane: Lane 0 discovery, likely Lane 3 implementation later.

Goal:

- Map current reminder model, worker, scheduling side effects, task reminder effects, and platform adapters.
- Draft migration shape for typed reminders and multiple reminders.

Inspect:

- `src/app/features/reminder/`
- `src/app/features/tasks/dialog-view-task-reminders/`
- task reminder effects/actions/selectors
- Electron notification code
- Android/iOS reminder bridge code

Output:

- Current data model and persistence path.
- Side-effect boundaries and `LOCAL_ACTIONS` compliance status.
- Proposed typed reminder model.
- Migration and rollback plan.
- Tests needed to prove remote replay does not fire notifications.

Definition of done:

- Reminder foundation slice 1.3 can be estimated and implemented safely.
