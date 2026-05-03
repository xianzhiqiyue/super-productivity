# TickTick Personal Parity Feature Matrix

Status: draft  
Date: 2026-05-03  
Scope: TickTick personal-productivity parity, excluding collaboration/account-sharing features  
Requirements: `docs/requirements/ticktick-parity-non-collab.md`

Legend:

- Support: `Strong`, `Partial`, `Weak/Unknown`, `Missing`, `Out of scope`.
- Complexity: `S`, `M`, `L`, `XL`.
- SOP lane: `L0` discovery/docs, `L1` small reversible, `L2` product feature, `L3` platform/data/integration.

## Summary

Super Productivity already has strong foundations for tasks, projects, tags, time tracking, Pomodoro, notes, attachments, repeat tasks, reminders, schedule/planner, boards, integrations, and local-first sync. The highest-value non-collaboration gaps are:

1. Chinese/English NLP quick capture with preview.
2. Reminder parity: multiple, persistent, daily planning, mobile location.
3. Unified Calendar/Schedule projection and richer calendar UX.
4. Timeline/light-Gantt.
5. Eisenhower Matrix rule editor and UX.
6. First-class habits.
7. Countdown.
8. Mobile widgets and voice capture.
9. TickTick personal import/export.
10. Personalization polish.

## Matrix

| ID  | TickTick personal capability               | Current support | Current repo evidence                                | Gap                                                 | Proposed owner/module           | Complexity | SOP lane | Priority |
| --- | ------------------------------------------ | --------------- | ---------------------------------------------------- | --------------------------------------------------- | ------------------------------- | ---------- | -------- | -------- |
| F01 | Inbox/task creation                        | Strong          | `src/app/features/tasks/`, `add-task-bar/`           | Improve capture UX and parser                       | tasks/capture                   | M          | L2       | P0       |
| F02 | Chinese/English natural-language quick add | Partial         | README short syntax; `task-shortcut.service.ts`      | Need locale-aware parser, preview/correction, tests | new capture parser facade       | L          | L2/L3    | P0       |
| F03 | Global desktop quick add                   | Partial         | Electron shell, shortcuts config                     | Verify and polish shortcut/window behavior          | electron + capture              | M          | L2       | P1       |
| F04 | Browser/right-click capture                | Weak/Unknown    | README mentions Chrome extension for web limitations | Need capture bridge or plugin/extension path        | plugin/browser capture provider | L          | L3       | P3       |
| F05 | Mobile widget quick add                    | Missing/Weak    | `android/`, `ios/`, `mobile/`                        | Native widgets and bridge                           | android first; iOS deferred     | XL         | L3       | P2       |
| F06 | Voice capture                              | Missing/Weak    | platform shell exists                                | Speech adapter + parser integration                 | platform/capture                | L          | L3       | P3       |
| F07 | Projects/lists                             | Strong          | `src/app/features/project/`                          | Folder/list grouping validation                     | project/menu-tree               | M          | L2       | P1       |
| F08 | Tags                                       | Strong          | `src/app/features/tag/`                              | Personalization/icons polish                        | tag/config                      | S/M        | L2       | P2       |
| F09 | Smart/custom filters                       | Partial         | task view customizer, work contexts                  | Need TickTick-like custom filter audit              | task-view-customizer            | M          | L2       | P2       |
| F10 | Priority levels                            | Partial/Strong  | task model/selectors                                 | Confirm four-level mapping and import mapping       | tasks/import                    | M          | L2       | P1       |
| F11 | Subtasks/checklists                        | Strong          | README, tasks module, markdown checklist             | High-limit behavior/import mapping                  | tasks/markdown-checklist        | M          | L2       | P1       |
| F12 | Markdown/rich task description             | Strong/Partial  | task detail, notes, markdown checklist               | Richer editing parity if needed                     | tasks/note/editor               | M          | L2       | P2       |
| F13 | Attachments/images/files                   | Strong          | `src/app/features/tasks/task-attachment/`            | Import/export coverage validation                   | task attachment/imex            | M          | L3       | P2       |
| F14 | Batch edit                                 | Partial/Unknown | task list/context menu                               | Need multi-select parity audit                      | tasks/task-list                 | M          | L2       | P2       |
| F15 | Search tasks/notes/archive                 | Partial         | notes, archive, tasks                                | Unified result typing and attachment metadata       | search/note/tasks               | L          | L2       | P2       |
| F16 | Multiple reminders                         | Partial         | `src/app/features/reminder/`                         | Multi-reminder model/migration                      | reminder                        | L          | L3       | P0       |
| F17 | End-time/deadline reminder                 | Partial         | deadline dialog/task schedule                        | Ensure explicit notification support                | reminder/tasks                  | M          | L2/L3    | P1       |
| F18 | Flexible recurrence                        | Strong/Partial  | `src/app/features/task-repeat-cfg/`                  | Import mapping and UX parity audit                  | task-repeat-cfg                 | M          | L2       | P1       |
| F19 | Daily planning reminder                    | Missing/Partial | planner, reminder, metrics                           | Configurable planning notification                  | reminder/planner/config         | M          | L2       | P1       |
| F20 | Persistent/constant reminders              | Missing         | reminder service                                     | Repeat-until-complete/snooze policy                 | reminder/platform adapters      | L          | L3       | P1       |
| F21 | Location reminders                         | Missing         | Android/iOS shells                                   | Geofencing + permission UX                          | mobile/reminder                 | XL         | L3       | P3       |
| F22 | Calendar month/week/day/agenda             | Partial/Strong  | `schedule/`, `planner/`                              | Consistency and parity polish                       | schedule/planner                | L          | L2       | P0       |
| F23 | Multi-week/multi-day calendar              | Partial         | schedule week/month components                       | UX/data projection audit                            | schedule                        | M/L        | L2       | P1       |
| F24 | Year overview                              | Missing/Weak    | schedule month exists                                | Year view optional                                  | schedule                        | M          | L2       | P3       |
| F25 | External calendar events                   | Partial         | `calendar-integration/`, schedule/ical               | Clear one-way/two-way policy and visual distinction | calendar-integration            | M          | L3       | P1       |
| F26 | Drag-to-schedule/resize                    | Partial         | planner/schedule UI                                  | Centralize mutation behavior                        | schedule projection + tasks     | L          | L2/L3    | P0       |
| F27 | Time-zone-aware planning                   | Partial         | `DateService` guidance, date utils                   | Audit and tests                                     | core/date/schedule              | L          | L3       | P1       |
| F28 | List view                                  | Strong          | task list/detail modules                             | Polish only                                         | tasks                           | S          | L1/L2    | P0       |
| F29 | Kanban                                     | Partial/Strong  | `src/app/features/boards/`                           | Configurable grouping and drag semantics            | boards                          | M          | L2       | P1       |
| F30 | Timeline/light-Gantt                       | Missing         | schedule/planner fields available                    | New view using schedule projection                  | timeline                        | L/XL       | L2/L3    | P2       |
| F31 | Eisenhower Matrix                          | Partial/Unknown | boards candidate                                     | Matrix preset + rule editor                         | boards/matrix                   | L          | L2       | P1       |
| F32 | Pomodoro tied to task                      | Strong          | `focus-mode/`, dialog-pomodoro-settings              | Reconcile reports                                   | focus/time/metric               | M          | L2       | P1       |
| F33 | Time tracking/worklog                      | Strong          | `time-tracking/`, `worklog/`                         | Import/export stats integration                     | time/metric/imex                | M          | L2/L3    | P2       |
| F34 | Focus statistics                           | Strong/Partial  | `metric/`                                            | Unified task/focus/habit stats                      | metric                          | L          | L2       | P2       |
| F35 | First-class habits                         | Partial         | `simple-counter/`, `habit-page`                      | Cadence, goal, reminders, stats, templates          | habit facade/simple-counter     | L          | L3       | P1       |
| F36 | Habit widgets/check-in                     | Missing/Weak    | Android/iOS shell                                    | Native widget integration                           | mobile/habit                    | XL         | L3       | P3       |
| F37 | Countdown                                  | Missing         | schedule/reminder can support dates                  | New bounded context or task-derived mode            | countdown                       | L          | L3       | P1       |
| F38 | Standalone notes                           | Strong/Partial  | `features/note/`                                     | Better linking/search/sticky UI                     | note/search/electron            | M/L        | L2       | P2       |
| F39 | Desktop sticky notes                       | Missing         | Electron shell                                       | Floating always-on-top note/task window             | electron/note                   | L          | L3       | P3       |
| F40 | TickTick personal import                   | Missing         | `imex/`                                              | Format spike + mapper + report                      | imex                            | L/XL       | L3       | P2       |
| F41 | Backup/export for new entities             | Partial         | `imex/`, `op-log/`                                   | Extend for habit/countdown/reminder changes         | imex/op-log                     | L          | L3       | P0       |
| F42 | URL scheme/deep links                      | Partial/Unknown | Electron/platform shells                             | Deep-link capture/open task                         | platform/capture                | M/L        | L3       | P3       |
| F43 | Email-to-task                              | Missing         | plugin system                                        | Provider/plugin only, no mandatory cloud            | plugins/provider                | XL         | L3       | P4       |
| F44 | Email reminders                            | Missing         | plugin system                                        | User SMTP/provider only                             | plugins/reminder provider       | XL         | L3       | P4       |
| F45 | Theme presets                              | Partial         | theme/config/styling guide                           | Built-in presets and accessibility                  | config/theme                    | M          | L2       | P3       |
| F46 | List backgrounds/visual accents            | Missing/Partial | project/tag config                                   | Per-list/project/tag visuals                        | project/tag/theme               | M          | L2       | P3       |
| F47 | Custom icons/colors                        | Partial         | project/tag/simple-counter config                    | Extend to habits/countdowns                         | config/entities                 | M          | L2/L3    | P2       |
| F48 | Keyboard shortcuts/command menu            | Strong/Partial  | README wiki, config keyboard                         | Cover new views/actions                             | config/shortcuts                | M          | L2       | P2       |
| F49 | Collaboration/shared lists                 | Out of scope    | SOP/product profile non-goal                         | None                                                | none                            | -          | -        | N/A      |
| F50 | Mandatory account/cloud sync               | Out of scope    | SOP/product profile non-goal                         | None                                                | none                            | -          | -        | N/A      |

## Phase 0 implementation implications

Start with decisions that unblock multiple high-priority items:

1. Shared schedule projection API: unlocks Calendar, Timeline, Countdown, Widgets, time-zone testing.
2. Reminder model extension: unlocks multiple/persistent/daily/location reminders.
3. Capture parser facade: unlocks NLP, widget quick add, voice, browser capture, email-to-task.
4. Habit facade decision: prevents premature migration from simple counters.
5. Countdown entity decision: prevents duplicated deadline/countdown state.
6. Import/export coverage policy: prevents new entity data loss.

## Phase 1 local hardening pointer

The current ranked local-ready backlog is maintained in `docs/plans/2026-05-03-phase-1-local-hardening-backlog.md`. It should be used when native device, Android Java, or browser/Karma verification is unavailable.
