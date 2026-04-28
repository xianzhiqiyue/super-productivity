# TickTick Feature Gap Todo

**Date:** 2026-04-27

**Goal:** Track product work needed to close high-value TickTick feature gaps while preserving Super Productivity's local-first, privacy-first, single-user focus.

**Scope decision:** Multi-user collaboration, shared lists, comments, assignees, and team permission models are explicitly out of scope for this todo list.

**Context:** Super Productivity already covers many overlapping areas: tasks, subtasks, notes, projects, tags, reminders, repeating tasks, schedule/planner views, boards, Pomodoro/focus mode, work logs, metrics, integrations, plugins, and cross-device sync via user-controlled providers. The items below focus on capabilities that are missing or meaningfully weaker compared with TickTick.

---

## Priority 1: High-impact personal productivity gaps

### TODO 1: Mobile home-screen widgets

**User value:** Let users see today's tasks and quickly add/check off tasks without opening the app.

**Candidate scope:**

- Android widget for Today / Inbox / selected project or tag.
- Quick-add action from widget.
- Mark task done from widget where platform APIs allow it.
- iOS widget feasibility spike; implement if Capacitor/native constraints are acceptable.

**Likely areas:**

- `android/`
- `ios/`
- `src/app/features/tasks/`
- `src/app/features/work-context/`
- native bridge / Capacitor integration

**Notes:** Keep widget data local. Avoid introducing a cloud dependency.

---

### TODO 2: Stronger natural-language quick add

**User value:** Users can type phrases like `Submit report tomorrow 5pm #work !high` and get due dates, reminders, tags, priorities, and recurrence parsed automatically.

**Candidate scope:**

- Extend existing quick-add / short-syntax behavior.
- Parse due date, due time, deadline, reminders, recurrence, project, tag, priority, estimate.
- Add preview or correction UI before task creation for ambiguous inputs.
- Add deterministic parser tests across time zones.

**Likely areas:**

- `src/app/features/tasks/`
- `src/app/features/tasks/add-task-bar/`
- `src/app/core/date/`
- `src/app/util/`

**Notes:** Date parsing must respect logical-day rules through `DateService` where applicable.

---

### TODO 3: Full habit tracker upgrade

**User value:** Make habits a first-class feature rather than a lightweight counter view.

**Candidate scope:**

- Habit model with schedule/frequency, goal type, unit, reminder, streak, pause/skip, archived state.
- Daily/weekly/monthly habit views.
- Rich habit stats: completion rate, streaks, missed days, trend chart.
- Habit check-in from Today / schedule / widget.
- Migration path from current simple counters where reasonable.

**Likely areas:**

- `src/app/features/simple-counter/`
- `src/app/pages/habit-page/`
- `src/app/features/metric/`
- `src/app/root-store/`
- sync/op-log model validation

**Notes:** Preserve existing simple-counter plugin API behavior or provide compatibility wrappers.

---

### TODO 4: Location-based reminders

**User value:** Remind users when arriving at or leaving a location.

**Candidate scope:**

- Task reminder type for location enter/exit.
- Location selection UI with radius.
- Android/iOS geofencing implementation.
- Desktop/web fallback explaining unsupported state.
- Permission, privacy, and battery-impact UX.

**Likely areas:**

- `src/app/features/reminder/`
- `src/app/features/tasks/dialog-view-task-reminders/`
- `android/`
- `ios/`
- Capacitor/native plugin layer

**Notes:** This is privacy-sensitive. Location data should remain local and sync only if the user already syncs task data.

---

## Priority 2: Calendar, planning, and project visualization

### TODO 5: Timeline / lightweight Gantt view

**User value:** Visualize project tasks by start/end/duration and drag to adjust schedule, similar to TickTick Timeline.

**Candidate scope:**

- Timeline view for selected project/tag/custom filter.
- Horizontal time scale with task bars.
- Drag to adjust start date/time and duration.
- Dependencies are optional; do not start with full project-management complexity.
- Integrate with existing scheduling fields and deadline semantics.

**Likely areas:**

- `src/app/features/schedule/`
- `src/app/features/planner/`
- `src/app/features/tasks/`
- new `src/app/features/timeline/` if warranted

**Notes:** Avoid duplicating scheduling state. Use existing task date/time fields as the source of truth.

---

### TODO 6: Calendar view parity improvements

**User value:** Make schedule planning feel closer to a full personal calendar.

**Candidate scope:**

- Improve month, week, multi-day, agenda, and multi-week navigation consistency.
- Better drag/drop timeboxing affordances.
- Clearer display of external calendar events vs local tasks.
- Optional yearly overview spike.
- Better mobile calendar navigation.

**Likely areas:**

- `src/app/features/schedule/`
- `src/app/features/planner/`
- `src/app/features/calendar-integration/`
- `docs/plans/2026-04-21-schedule-week-range-header.md`

**Notes:** This should build on existing schedule/planner work instead of creating a separate calendar subsystem.

---

### TODO 7: Countdown / important dates

**User value:** Track upcoming milestones such as birthdays, releases, renewals, and deadlines in a dedicated view/widget.

**Candidate scope:**

- Countdown entity or task-derived countdown mode.
- Dashboard/list of upcoming countdowns.
- Optional reminders.
- Optional integration with schedule and Today view.

**Likely areas:**

- `src/app/features/reminder/`
- `src/app/features/schedule/`
- `src/app/features/tasks/`
- possible new `src/app/features/countdown/`

**Notes:** Prefer deriving from tasks/deadlines first unless a separate entity is clearly needed.

---

### TODO 8: Eisenhower Matrix rule editor polish

**User value:** Users can configure how tasks flow into matrix quadrants and use it as a daily prioritization surface.

**Candidate scope:**

- Audit current boards/Eisenhower support.
- Add or improve rule editing for urgent/important mapping.
- Add onboarding examples and defaults.
- Add tests for quadrant classification.

**Likely areas:**

- `src/app/features/boards/`
- `src/app/features/tasks/`
- `docs/wiki/`

**Notes:** Super Productivity already has customizable boards; this is likely a UX/rules gap, not a full new feature.

---

## Priority 3: Capture, reminders, and ambient access

### TODO 9: Voice input quick capture

**User value:** Add tasks hands-free on mobile or desktop.

**Candidate scope:**

- Mobile speech-to-text quick add.
- Desktop/web support where browser APIs are available.
- Feed recognized text into the natural-language quick-add parser.
- Clear offline/privacy limitations in UI.

**Likely areas:**

- `src/app/features/tasks/add-task-bar/`
- `src/app/core/platform/`
- Capacitor/native bridge if browser APIs are insufficient

**Notes:** Avoid sending voice data to third-party services unless explicitly optional and user-configured.

---

### TODO 10: Email reminders

**User value:** Receive reminders by email in addition to local notifications.

**Candidate scope:**

- Feasibility spike: local-first apps cannot send email reliably without a service or user SMTP.
- Option A: user-configured SMTP provider.
- Option B: plugin-based email reminder provider.
- Option C: explicitly reject core support and document why.

**Likely areas:**

- `src/app/features/reminder/`
- `src/app/plugins/`
- `packages/plugin-api/`

**Notes:** Do not introduce centralized Super Productivity email infrastructure without an explicit product decision.

---

### TODO 11: Email-to-task capture

**User value:** Forward or send emails to create tasks.

**Candidate scope:**

- Feasibility spike for local-first implementation.
- User-owned IMAP polling integration or plugin.
- Parse subject/body/metadata into task title, notes, attachments, due date hints.
- Security review for credentials and attachment handling.

**Likely areas:**

- `src/app/plugins/`
- `packages/plugin-api/`
- `src/app/features/tasks/`
- `src/app/imex/`

**Notes:** Plugin-first is likely safer than adding a core mail client.

---

### TODO 12: Constant / persistent reminders

**User value:** Keep reminding until a task is completed or snoozed.

**Candidate scope:**

- Reminder option: repeat until done.
- Snooze controls.
- Platform-specific behavior audit for desktop/mobile notifications.
- Respect do-not-disturb/focus settings.

**Likely areas:**

- `src/app/features/reminder/`
- `src/app/features/tasks/store/task-reminder.effects.ts`
- `electron/`
- mobile notification bridge

**Notes:** Needs careful UX to avoid annoying users.

---

### TODO 13: Daily planning reminder

**User value:** Prompt the user to review today's tasks and plan the day.

**Candidate scope:**

- Configurable daily planning notification.
- Opens Today/planner with suggested review flow.
- Optional end-of-day reflection link.

**Likely areas:**

- `src/app/features/reminder/`
- `src/app/features/planner/`
- `src/app/features/metric/`
- `src/app/features/config/`

**Notes:** This should reuse existing reminder and daily summary/reflection concepts.

---

## Priority 4: Personalization and desktop convenience

### TODO 14: Desktop sticky notes

**User value:** Keep selected tasks or notes visible outside the main app window.

**Candidate scope:**

- Electron-only floating sticky window.
- Pin task list, task note, or freeform note.
- Always-on-top toggle.
- Persist window position and selected content.

**Likely areas:**

- `electron/`
- `src/app/features/note/`
- `src/app/features/tasks/`
- IPC definitions

**Notes:** Desktop-only. Web/mobile should hide or disable the feature cleanly.

---

### TODO 15: Richer themes and list backgrounds

**User value:** More consumer-friendly personalization comparable to TickTick themes/list backgrounds.

**Candidate scope:**

- More built-in theme presets.
- Per-project/tag/list background image or gradient.
- Accessibility contrast checks.
- Import/export theme settings.

**Likely areas:**

- `src/app/core/theme/`
- `src/app/features/config/`
- `src/app/features/project/`
- `src/app/features/tag/`
- `docs/styling-guide.md`

**Notes:** Read and follow `docs/styling-guide.md` before implementation.

---

### TODO 16: Time-zone-aware planning polish

**User value:** Better planning when traveling or working across time zones.

**Candidate scope:**

- Audit existing date/time and logical-day handling.
- Add explicit time-zone display controls where useful.
- Better UX for tasks/events created in another time zone.
- Tests across representative time zones.

**Likely areas:**

- `src/app/core/date/`
- `src/app/features/schedule/`
- `src/app/features/calendar-integration/`
- date utility tests

**Notes:** Must preserve sync-replay determinism. Use `DateService` and existing logical-day patterns.

---

## Cross-cutting acceptance criteria

For each implemented todo:

- Preserve local-first behavior and avoid mandatory cloud services.
- Add or update unit tests for state/model/parser logic.
- Add E2E coverage for important user flows when practical.
- Use existing NgRx/meta-reducer patterns; avoid remote-sync side effects.
- Use `inject(LOCAL_ACTIONS)` for effects.
- Update `src/assets/i18n/en.json` only for new translation keys.
- Run `npm run checkFile <filepath>` for each modified TypeScript or SCSS file.
- Update `ARCHITECTURE-DECISIONS.md` if the feature introduces a durable cross-module pattern.
