# TickTick Parity Requirements

Status: draft  
Date: 2026-05-03  
Owner: TBD  
Goal: Make Super Productivity functionally comparable to TickTick while preserving Super Productivity's local-first/privacy-first positioning.

## Sources

- TickTick official features: https://ticktick.com/features
- TickTick Help Center feature guide: https://help.ticktick.com/
- TickTick App Store listing: https://apps.apple.com/us/app/ticktick-to-do-list-calendar/id626144601
- Super Productivity README and local feature modules in `src/app/features/`.

## Product positioning

We are not simply cloning UI. The target is feature parity for the same user jobs:

1. Capture everything quickly.
2. Organize tasks by lists/projects/tags/filters.
3. Plan work in calendar and timeline views.
4. Never miss reminders.
5. Focus with Pomodoro/time tracking.
6. Build habits and track progress.
7. Collaborate/share when needed.
8. Work cross-platform with reliable sync.
9. Personalize views, themes, shortcuts, and widgets.

## Current Super Productivity baseline

Already strong or partially present:

- Tasks, subtasks, projects, tags, color coding.
- Timeboxing, time tracking, timesheets/worklog export.
- Pomodoro/focus mode and break reminders.
- Personal metrics/productivity reports.
- Notes, task attachments, project bookmarks.
- Repeat task configuration.
- Reminders and tracking reminders.
- Planner/schedule/calendar-related modules, including iCal/CalDAV-related support.
- Issue integrations: Jira, Trello, GitHub, GitLab, Gitea, OpenProject, Linear, ClickUp, Azure DevOps.
- Local-first sync/backup: Dropbox, WebDAV, SuperSync/op-log.
- Boards/Kanban-like module exists.
- Habit-like/simple counter module exists.
- Keyboard shortcuts and quick task syntax.
- Privacy-first: no accounts/analytics required.

Likely major parity gaps or needs validation:

- TickTick-grade all-in-one Calendar UX: yearly/monthly/weekly/agenda/multi-day/multi-week/grid.
- TickTick Timeline/light-Gantt view with drag duration/start editing.
- Eisenhower Matrix with customizable quadrant rules.
- Full collaboration: shared lists, members, assignment, comments/activity, shared reminders.
- Mobile widgets and platform-native quick capture parity.
- Voice/Siri/email/browser extension capture parity.
- Location reminders and constant reminders.
- Countdown feature as first-class entity.
- Rich notes/summary experience comparable to TickTick notes.
- Theme/list background personalization parity.
- Cross-platform account/cloud sync equivalent if collaboration is required.

## Feature requirements by domain

### R1. Quick capture

Must have:

- Global desktop shortcut quick-add.
- Natural language parsing for date/time/repeat/reminder/list/tag/priority.
- Quick add from mobile widgets.
- Browser extension/right-click capture.
- Email-to-task capture.
- Voice capture on supported platforms.
- Optional calendar-side task creation.

Acceptance criteria:

- A user can create a dated recurring task with tags and priority from one input line.
- Capture works while the app is not focused on desktop.
- Mobile users can view and add tasks from widgets.
- Captured content preserves source context when created from browser/email.

### R2. Task model and organization

Must have:

- Lists/projects/folders or equivalent hierarchy.
- Tags.
- Smart filters/custom filters.
- Four priority levels compatible with TickTick semantics.
- Due date, start date/time, duration, deadline/end time.
- Subtasks/checklists with high limits.
- Task description with Markdown/rich text.
- Comments or activity thread if collaboration is enabled.
- Attachments/images/files.
- Batch edit.
- Sorting/grouping by order/date/name/priority/tag/list/status.
- Fast search across tasks, notes, attachments metadata, and completed/archive items.

Acceptance criteria:

- TickTick import can map core task fields without data loss except explicitly documented non-goals.
- List/detail layout supports category list, task list, and detail panel flow.
- Users can batch move, tag, prioritize, schedule, complete, and delete tasks.

### R3. Reminders and recurrence

Must have:

- Multiple reminders per task.
- End-time/deadline notification.
- Flexible recurring rules: daily/weekly/monthly/yearly/custom.
- Daily planning reminder.
- Constant reminder until complete/snoozed.
- Location reminder on supported mobile platforms.
- Email reminder if cloud/account service exists.
- Snooze, reschedule, complete from notification where platform allows.

Acceptance criteria:

- A user can set up to 5 reminders per task.
- Recurring tasks generate/appear deterministically across sync clients.
- Unsupported platform capabilities degrade gracefully with clear UI messaging.

### R4. Calendar and schedule planning

Must have:

- Year, month, week, multi-week, day/multi-day, and agenda/list views.
- Calendar subscriptions/import, including external calendars.
- Two-way or clearly scoped one-way calendar integration policy.
- Drag-to-schedule and drag-to-resize duration.
- Time blocking with tasks.
- Calendar event visibility controls and color coding.
- Time zone handling for travel/business planning.

Acceptance criteria:

- Tasks and external events are visible in one planning surface.
- Dragging a task in calendar updates schedule/duration consistently.
- Time zone changes do not silently shift intended local-time tasks.

### R5. View modes

Must have:

- List view.
- Kanban view with configurable grouping columns.
- Timeline/light-Gantt view based on task duration/start/end.
- Eisenhower Matrix view.
- Today/Upcoming/Inbox/Scheduled/Completed/Archive views.

Acceptance criteria:

- View mode changes do not alter task data unless the user drags/edits explicitly.
- Kanban grouping can be by status/list/priority/date/custom field where supported.
- Timeline supports drag start/end/duration adjustments.
- Matrix rules are configurable and explainable.

### R6. Focus, Pomodoro, and time tracking

Must have:

- Pomodoro timer tied to tasks.
- Stopwatch/timer focus sessions.
- Break reminders.
- Focus statistics by day/week/month/list/tag/task.
- Manual edit of focus sessions/time logs.
- Optional HealthKit or platform health integration if mobile parity is required.

Acceptance criteria:

- Focus time can be attributed to tasks/lists/tags.
- Reports reconcile task time tracking and Pomodoro focus sessions.

### R7. Habits and counters

Must have:

- Habit creation with goal, frequency, reminder, icon/color.
- Daily check-in flow.
- Habit library/templates.
- Streaks, heatmap, completion stats.
- More than 5 active habits if aiming Premium parity.

Acceptance criteria:

- Users can track daily, weekly, and custom cadence habits.
- Habit stats survive sync and timezone changes.

### R8. Countdown

Must have:

- Countdown entity for birthdays, anniversaries, events, deadlines.
- Repeat yearly option.
- Widgets/list/calendar integration.
- Custom style/icon/color.

Acceptance criteria:

- Countdown can be displayed independently and inside relevant calendar/planning views.

### R9. Notes and knowledge capture

Must have:

- Standalone notes, not only task descriptions.
- Markdown/rich text formatting.
- Images/attachments.
- Notes summary/list/search.
- Link notes to tasks/projects/lists/tags.

Acceptance criteria:

- Users can save non-actionable information without turning it into a task.
- Search returns both tasks and notes with clear type distinction.

### R10. Collaboration and sharing

Must have if full TickTick parity is literal:

- User accounts or share identities.
- Shared lists.
- Invite members.
- Assign tasks.
- Shared reminders and notifications.
- Comments/activity.
- Conflict resolution and permissions.
- Offline edits with later sync.

Acceptance criteria:

- A shared list supports at least owner/editor/viewer roles.
- Assignment and comments sync to all members.
- Conflicts are visible or automatically resolved without data loss.

Critical product decision:

- This conflicts with pure local-first/no-account simplicity. We need a collaboration architecture decision before implementation.

### R11. Sync, import/export, and integrations

Must have:

- Cross-device sync.
- Backup/restore.
- Import from TickTick if migration is a goal.
- Calendar subscription/integration.
- Notion/Zapier/Slack/Alexa/Siri-style external integrations, or scoped alternatives.
- URL scheme/deep links.
- Browser extension capture.

Acceptance criteria:

- A user can migrate representative TickTick data into Super Productivity.
- Sync preserves task, reminder, recurrence, focus, habit, note, and collaboration data where supported.

### R12. Personalization and productivity UX

Must have:

- Keyboard shortcuts and command menu.
- Configurable themes.
- List backgrounds.
- Custom icons/colors for lists/tags/habits/countdowns.
- Widgets/sticky notes.
- Start page configuration.
- Compact/comfortable density options.

Acceptance criteria:

- Power users can navigate/create/edit primarily via keyboard.
- Users can personalize visual organization without custom CSS.

### R13. Platform coverage

Must have:

- Web/PWA.
- Desktop: Windows/macOS/Linux.
- Mobile: iOS/Android.
- Wearable/watch support: optional but part of full TickTick ecosystem parity.
- Platform-specific feature matrix for notifications, widgets, voice, location, health.

Acceptance criteria:

- Each feature declares supported platforms and fallback behavior.

## Prioritized delivery slices

### Phase 0: Parity audit and product decisions

- Build a feature matrix: TickTick feature -> current Super Productivity support -> gap -> platform -> complexity.
- Decide whether “complete parity” includes collaboration/account cloud.
- Decide legal/product line: inspired parity vs clone; avoid copying proprietary UI/assets/wording.
- Define import/export target for TickTick data.

### Phase 1: Core personal productivity parity

- NLP quick-add improvements.
- Reminder upgrades: multiple, constant, daily planning, recurrence UX.
- Calendar view completeness and drag scheduling.
- Kanban grouping polish.
- Eisenhower Matrix MVP.
- Countdown MVP.
- Habit tracker parity pass.
- Notes/search parity pass.

### Phase 2: Advanced planning and analytics

- Timeline/light-Gantt.
- Advanced smart filters.
- Statistics unification for tasks/focus/habits.
- Theme/list background personalization.
- Widgets/sticky notes.

### Phase 3: Capture and integrations

- Email-to-task.
- Browser extension capture parity.
- Voice/Siri/assistant capture.
- URL scheme/deep links.
- Notion/Zapier/Slack/Alexa-style integration strategy.

### Phase 4: Collaboration/cloud parity

Only after architecture approval:

- Accounts/share identities.
- Shared lists and roles.
- Assignment/comments/activity.
- Collaborative notifications.
- Conflict handling and audit trail.

## Open decisions

1. Does “full TickTick parity” require real-time collaboration, shared lists, and accounts?
2. Are we keeping local-first/no-registration as a hard constraint?
3. Which platforms are required for v1 parity: desktop only, web+desktop, or web+desktop+mobile?
4. Do we need TickTick import as a hard acceptance criterion?
5. Should Eisenhower/Timeline/Calendar match TickTick behavior exactly or only user jobs?
6. Are premium-style limits relevant, or should open-source edition be unlimited by default?
7. Which integrations matter first for target users: Google Calendar, Apple Calendar, Notion, Slack, Zapier, Alexa/Siri, email?

## Definition of done for parity initiative

- Feature matrix is complete and reviewed.
- Each requirement has UX spec, data model impact, tests, and platform support notes.
- Existing local-first privacy promises are either preserved or consciously updated.
- Migration/import story is documented.
- Parity tests cover task creation, recurrence, reminders, views, sync, and platform fallbacks.
