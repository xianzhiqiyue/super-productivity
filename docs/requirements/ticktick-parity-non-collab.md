# TickTick Personal Parity Requirements (No Collaboration)

Status: draft  
Date: 2026-05-03  
Scope: personal productivity parity with TickTick, excluding collaboration/team/account-sharing features  
SOP lane: Lane 3 for the initiative, Lane 2 for most individual product slices

## 1. Product goal

Build a Chinese-first, local-first personal todo product that covers the personal productivity jobs users expect from TickTick without adding multi-user collaboration or mandatory cloud accounts.

The target is functional parity for personal use cases, not a visual clone. We should avoid copying proprietary UI/assets/wording and instead implement equivalent user jobs within Super Productivity's architecture.

## 2. Explicit non-goals

The following TickTick-style capabilities are out of scope for this initiative:

- Shared lists.
- Multi-user collaboration.
- Member invitations.
- Assignees.
- Team comments/activity streams.
- Shared permissions/roles.
- Real-time collaborative editing.
- Mandatory central account/cloud service.

Email reminders and email-to-task are still allowed only if implemented with user-owned infrastructure or plugin/provider architecture. They must not introduce a mandatory Super Productivity cloud account.

## 3. Product constraints

- Preserve local-first and privacy-first behavior.
- Sync must remain user-controlled: local, WebDAV, Dropbox, SuperSync, or explicit plugin/provider.
- Features must declare platform support and graceful fallback behavior.
- Chinese UX is first-class: Chinese NLP examples, date/time wording, onboarding, and empty states.
- Date/logical-day logic must follow the repository's `DateService` patterns.
- NgRx effects must use `LOCAL_ACTIONS`; remote sync replay must not retrigger side effects.
- Data model changes need migration/rollback notes and sync/op-log validation impact analysis.

## 4. User personas and scenarios

### P1. Personal daily planner

Wants to capture tasks quickly, plan Today/Upcoming, set reminders, and finish daily work without missing deadlines.

### P2. Knowledge-heavy individual worker

Uses tasks, notes, attachments, calendar events, and project views to manage work and personal life in one place.

### P3. Mobile-first habit builder

Uses widgets, reminders, habits, countdowns, and Pomodoro/focus stats across mobile and desktop.

### P4. Power user

Uses keyboard shortcuts, NLP quick-add, custom filters, Kanban, timeline, Matrix, themes, and import/export.

## 5. Requirements

### R1. Quick capture and NLP

Must support:

- Global desktop quick-add shortcut.
- Add task from focused app context where platform allows.
- Chinese and English natural-language parsing for due date/time, start date/time, duration, reminder, recurrence, tag, project/list, priority, and estimate.
- Preview/correction UI for ambiguous parses.
- Browser extension/right-click capture or equivalent plugin path.
- Mobile widget quick-add.
- Voice capture where platform APIs permit, feeding recognized text into the same parser.

Acceptance criteria:

- User can type examples like `明天下午5点交报告 #工作 !高 每周一 提前30分钟提醒` and see parsed fields before save.
- Parser behavior is deterministic under representative time zones and logical-day settings.
- Unsupported capture surfaces are hidden or documented per platform.

### R2. Task organization

Must support:

- Inbox, Today, Upcoming/Scheduled, Completed, Archive.
- Projects/lists and tags with colors/icons.
- Optional folders or equivalent grouping for lists/projects.
- Smart/custom filters.
- Four priority levels mapped to current priority model or migrated cleanly.
- Subtasks/checklists.
- Markdown task description.
- Attachments/images/files.
- Batch edit: move, tag, priority, schedule, complete, delete.
- Sorting/grouping by order/date/name/priority/tag/project/status.
- Fast search across active tasks, completed/archive tasks, notes, and attachment metadata.

Acceptance criteria:

- TickTick import can map personal task fields without loss except documented unsupported fields.
- Users can batch-edit at least 20 selected tasks without individual detail-panel edits.

### R3. Reminders and recurrence

Must support:

- Multiple reminders per task, target parity: up to 5.
- End-time/deadline notification.
- Flexible repeat rules: daily, weekly, monthly, yearly, custom.
- Daily planning reminder.
- Constant/persistent reminder until complete or snoozed.
- Location reminders on Android/iOS if native geofencing is feasible.
- Notification actions: complete, snooze, reschedule where platform allows.

Acceptance criteria:

- Repeating tasks and reminders behave deterministically after sync replay.
- Location reminders are local/private and request permissions only after explicit user action.
- Desktop/web fallback states are clear for mobile-only reminder types.

### R4. Calendar and schedule planning

Must support:

- Month, week, multi-week, day/multi-day, agenda/list views.
- Year overview as a lower-priority parity feature.
- External calendar subscriptions/import with clear one-way/two-way policy.
- Tasks and external events in one planning surface.
- Drag-to-schedule and drag-to-resize duration.
- Time blocking.
- Time zone display/handling for travel and cross-zone planning.
- Color coding by project/tag/calendar source.

Acceptance criteria:

- Dragging a task in calendar updates source task scheduling fields only once and syncs correctly.
- External calendar events remain visually distinct from local tasks.
- Time zone changes do not silently shift logical-day intent.

### R5. View modes

Must support:

- List/detail view.
- Kanban/Boards with configurable grouping.
- Timeline/light-Gantt for task start/end/duration.
- Eisenhower Matrix with configurable quadrant rules.
- Today/Upcoming/Scheduled/Completed/Archive entry points.

Acceptance criteria:

- Switching views is non-destructive.
- Drag operations in Kanban/Timeline/Matrix have explicit, testable data effects.
- Matrix rules are explainable in UI and covered by classification tests.

### R6. Focus, Pomodoro, and time tracking

Must support:

- Pomodoro tied to selected task.
- Stopwatch/manual focus sessions.
- Break reminder.
- Focus/time reports by task, project, tag, day/week/month.
- Manual edit of time/focus sessions.
- Optional platform health export remains a future enhancement.

Acceptance criteria:

- Focus stats reconcile with existing time tracking/worklog exports.
- Manual edits are persisted and synced without double-counting.

### R7. Habits

Must support:

- First-class habit model or compatible wrapper around current simple counters.
- Frequency: daily, weekly, selected weekdays, custom cadence.
- Goal type: check-off, count, duration, boolean.
- Reminder, icon/color, archive/pause/skip.
- Habit templates/library.
- Streaks, heatmap, completion rate, trend stats.
- Habit check-in from Today, habit page, and widget where supported.

Acceptance criteria:

- Habits survive sync and time zone changes with deterministic check-in day assignment.
- Existing simple counters migrate or continue working through compatibility layer.

### R8. Countdown

Must support:

- Countdown entity or task-derived countdown mode for birthdays, anniversaries, renewals, releases, deadlines.
- Repeat yearly option.
- Optional reminder.
- Calendar/Today/widget integration.
- Custom icon/color/style.

Acceptance criteria:

- Countdown items can be shown independently and alongside scheduled tasks.
- A task deadline can optionally be pinned as countdown without duplicating data unexpectedly.

### R9. Notes and knowledge capture

Must support:

- Standalone notes independent from tasks.
- Markdown/rich text editing.
- Images/attachments.
- Notes list/summary/search.
- Links to tasks/projects/tags.
- Optional desktop sticky note surface.

Acceptance criteria:

- Users can store non-actionable information without creating a task.
- Search clearly distinguishes task vs note results.

### R10. Integrations and import/export

Must support:

- TickTick personal data import feasibility and implementation plan.
- Backup/restore compatibility for new entities.
- Calendar subscription/integration.
- URL scheme/deep links.
- Browser capture path.
- Plugin/provider architecture for email-to-task, email reminders, Notion/Zapier/Slack/Alexa/Siri-like integrations where core support would violate local-first constraints.

Acceptance criteria:

- New entities are included in export/backup/sync or explicitly documented as local-only.
- Import reports unsupported fields and preserves raw source metadata where practical.

### R11. Personalization and ambient access

Must support:

- Keyboard shortcuts and command menu coverage for new views.
- Built-in theme presets.
- Per-project/tag/list backgrounds or visual accents.
- Custom icons/colors for lists/tags/habits/countdowns.
- Desktop sticky notes.
- Mobile widgets for Today, Inbox, selected project/tag, habits, countdowns.
- Accessibility contrast checks for new visual customization.

Acceptance criteria:

- Personalization never makes core content unreadable under supported themes.
- Unsupported platform features are not shown as broken actions.

## 6. Cross-cutting acceptance criteria

For every feature slice:

- Requirement brief updated.
- UI/UX note added for visible user flows.
- Data model impact documented.
- Unit tests for reducers/selectors/parsers/classifiers.
- Targeted component/service tests for user-visible behavior.
- E2E or manual smoke plan for major flows.
- `npm run checkFile <filepath>` for modified TypeScript/SCSS files.
- Docs updated if behavior or user workflow changes.

## 7. Open implementation decisions

1. Use separate entities or task-derived projections for Countdown?
2. Extend `simple-counter` or introduce a new `habit` bounded context?
3. Where should reusable schedule projection live to serve Calendar, Timeline, Matrix, Widgets, and Reminders?
4. Which integrations belong in core vs plugin/provider?
5. What is the minimum supported mobile widget scope for first release?
6. What TickTick import format is available and legally/technically acceptable?
