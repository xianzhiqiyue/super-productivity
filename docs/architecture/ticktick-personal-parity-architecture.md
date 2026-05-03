# TickTick Personal Parity Architecture

Status: draft  
Date: 2026-05-03  
Related requirements: `docs/requirements/ticktick-parity-non-collab.md`  
Scope: non-collaborative TickTick-style personal productivity parity

## 1. Architectural goals

- Preserve local-first, privacy-first behavior.
- Add personal productivity parity without adding mandatory accounts or shared-list collaboration.
- Reuse existing Super Productivity bounded contexts before creating new subsystems.
- Keep scheduling data single-sourced to avoid Calendar/Timeline/Reminder drift.
- Make platform-specific capabilities explicit and gracefully degradable.
- Keep sync/op-log deterministic for recurrence, reminders, habits, countdowns, and time-zone-sensitive state.

## 2. Current architecture anchors

Existing bounded contexts to reuse:

- `src/app/features/tasks/`: task model, task UI, detail panel, attachments, task services.
- `src/app/features/project/` and `src/app/features/tag/`: organization and color grouping.
- `src/app/features/task-repeat-cfg/`: repeat task model and generation.
- `src/app/features/reminder/`: reminder model, worker, reminder service.
- `src/app/features/planner/` and `src/app/features/schedule/`: planning/calendar surfaces.
- `src/app/features/calendar-integration/`: external calendar events.
- `src/app/features/focus-mode/`, `src/app/features/time-tracking/`, `src/app/features/worklog/`, `src/app/features/metric/`: focus/time/statistics.
- `src/app/features/simple-counter/` and `src/app/pages/habit-page/`: habit/counter starting point.
- `src/app/features/boards/`: Kanban/Matrix candidate surface.
- `src/app/features/note/`: standalone notes.
- `src/app/imex/`, `src/app/op-log/`: import/export, sync, persistence, operation log.
- `electron/`, `android/`, `ios/`: platform shells and native capabilities.

## 3. Proposed architecture

### 3.1 Personal productivity shell

Expose personal parity surfaces without creating a monolithic TickTick clone module:

- Capture: quick add, NLP preview, browser/native/widget capture.
- Organize: Inbox, projects, tags, filters, search.
- Plan: Today, Upcoming, Calendar, Timeline.
- Prioritize: Eisenhower Matrix, Kanban/Boards.
- Focus: Pomodoro, time tracking, break reminder, stats.
- Grow: Habits, Countdown.
- Remember: Notes, attachments, sticky notes.

### 3.2 Shared schedule projection layer

Create or formalize a reusable projection layer for all time-based views:

```text
Task + RepeatCfg + Reminder + CalendarEvent + Habit + Countdown
        -> ScheduleProjectionService / selectors
        -> Calendar, Today, Upcoming, Timeline, Widgets, Reminders
```

Responsibilities:

- Normalize task dates, start/end/duration, deadlines, repeat projections, external events, countdown dates, habit due/check-in state.
- Apply `DateService` logical-day rules at service boundaries.
- Expose pure selectors/utilities for reducers/selectors where deterministic sync replay matters.
- Avoid writing projection-only state unless required for performance.

Non-responsibilities:

- It does not own task mutation.
- It does not trigger reminders directly during remote sync replay.

### 3.3 Capture/NLP pipeline

```text
Input source -> CaptureCommand -> Parser -> Preview -> TaskDraft -> Domain action
```

Input sources:

- Add task bar.
- Global shortcut quick add.
- Browser extension/plugin.
- Mobile widget.
- Voice input.
- URL scheme/deep link.
- Optional email/provider plugin.

Parser outputs a structured draft with confidence and ambiguity flags:

- title,
- project/list,
- tags,
- priority,
- due/start/end/duration,
- reminder offsets,
- recurrence,
- estimate,
- source metadata.

The preview UI lets users accept or correct ambiguous parses before dispatching create/update actions.

### 3.4 Reminder architecture

Extend reminders with a discriminated union:

- absolute time reminder,
- relative-to-start/due/deadline reminder,
- persistent/constant reminder policy,
- daily planning reminder,
- location reminder, mobile-only.

Reminder side effects stay local-action-only:

- Effects must use `LOCAL_ACTIONS`.
- Remote sync replay updates reminder state but does not double-fire notifications.
- Platform adapters handle Electron, Capacitor, browser worker, and unsupported fallbacks.

### 3.5 View-mode architecture

Each view is a projection plus controlled mutations:

- Calendar: projection by day/time; drag writes schedule fields.
- Timeline: projection by start/end/duration; drag writes start/end/duration.
- Kanban: projection by grouping rule; drag writes the field represented by the target column only when grouping is mutable.
- Eisenhower Matrix: projection by configurable rules; drag writes priority/date/tag/custom flags according to rule mapping.

Rules must be explicit, serializable, testable, and included in config/sync where appropriate.

### 3.6 Habit architecture

Recommended path: create a habit domain facade first. Let it read current simple counters during phase 1, then decide whether to split storage after model tests define required semantics.

Habit concepts:

- habit definition: title, icon/color, cadence, goal, reminder, archive/pause.
- habit log: date/logical day, value, status, source.
- derived stats: streak, completion rate, heatmap, trend.

### 3.7 Countdown architecture

Prefer a small first-class `countdown` bounded context if countdowns need independent icons/style/repetition and widget support. Allow optional links to tasks/deadlines.

```text
CountdownDefinition -> CountdownProjection -> Today/Calendar/Widget/CountdownPage
```

Avoid duplicating task deadlines by storing optional `taskId` links when a countdown is derived from a task.

### 3.8 Notes and sticky notes architecture

Reuse `features/note` for standalone notes. Add:

- search indexing integration,
- task/project/tag linking,
- optional sticky note window on Electron,
- platform-hidden fallback for web/mobile.

Electron sticky notes should communicate through typed IPC events and reuse existing note/task rendering where possible.

### 3.9 Plugin/provider architecture for non-local features

Features that require external services should be provider/plugin-first:

- email reminders via user SMTP provider,
- email-to-task via user IMAP provider,
- Notion/Zapier/Slack/Alexa-like integrations,
- browser capture if separate extension packaging is needed.

Core stores only provider configuration and resulting local tasks/notes. Secrets must use existing secure storage patterns or platform credential stores where available.

### 3.10 Sync, import/export, and migration

New durable entities must integrate with:

- model validation,
- persistence,
- op-log operations,
- backup/export,
- import/migration,
- conflict behavior.

Migration rules:

- Add forward migrations for new entity stores/config.
- Preserve legacy `simple-counter` data.
- Record unsupported imported TickTick fields in import report.
- Do not trigger notification/focus side effects during import/sync replay.

## 4. Data ownership boundaries

| Domain              | Owns                                                                 | Does not own                          |
| ------------------- | -------------------------------------------------------------------- | ------------------------------------- |
| Task                | title, status, priority, schedule fields, tags/projects, attachments | external calendar event source data   |
| Repeat              | recurrence config and repeat projection rules                        | notification delivery                 |
| Reminder            | reminder definitions and local notification policies                 | task scheduling source of truth       |
| Schedule projection | read-only combined timeline/calendar view model                      | durable entity mutation               |
| Habit               | habit definitions and logs                                           | task completion state                 |
| Countdown           | countdown definitions/projections                                    | task deadline ownership unless linked |
| Notes               | standalone note content and links                                    | task description ownership            |
| View modes          | projection rules and user preferences                                | hidden domain-specific mutations      |
| Platform adapters   | native notification/widget/voice/geofence implementations            | domain validation                     |

## 5. Risks and mitigations

- Data model drift across Calendar/Timeline/Reminder: mitigate with shared schedule projection and source-of-truth rules.
- Remote sync side effects: enforce `LOCAL_ACTIONS` and sync replay guards.
- Time zone bugs: centralize logical-day logic and add timezone tests.
- Habit migration ambiguity: introduce facade before storage migration.
- Mobile platform complexity: feature matrix and graceful fallback per platform.
- Plugin/provider security: provider threat model before storing credentials.
- UI sprawl: reuse existing surfaces and keep each feature behind clear navigation entry points.

## 6. Architecture decisions needed

1. Countdown: first-class entity vs task-derived only.
2. Habit: facade over simple-counter vs new storage model.
3. Schedule projection: new service/selectors location and public API.
4. Reminder model extension shape and platform adapter contract.
5. Integration provider boundary and secret storage policy.
6. TickTick import format and raw metadata preservation policy.
