# Todo Shell Visual Smoke Checklist

Date: 2026-05-03  
Initiative: TickTick-like personal Todo UI  
Scope: UI-1 through UI-10 desktop/web and mobile/compact smoke verification.

## 1. Purpose

Use this checklist after launching the app locally in browser or Electron to verify that the TickTick-like Todo shell changes are visually coherent and behaviorally safe.

This checklist is manual/visual by design. It complements the existing `npm run checkFile` evidence already collected for changed files.

## 2. Known environment limits

- `npm run test:file ...` can build the Angular browser bundle in this environment, but Karma cannot launch because no Chrome binary is available and `CHROME_BIN` is unset.
- Browser/pixel smoke remains pending until a Chrome/dev-server environment is available.
- Android compile smoke remains blocked in this environment when `JAVA_HOME` is unset and no `java` binary is available.

## 3. Suggested launch commands

Desktop Electron:

```bash
npm start
```

Web dev server:

```bash
npm run startFrontend
```

If using a browser for mobile layout checks, open responsive mode and verify at:

- Desktop: 1280px wide or larger.
- Tablet/compact: 800px wide.
- Mobile: 390px wide.
- Very narrow mobile: 360px wide.

## 4. Desktop Todo shell checks

### 4.1 Left navigation IA

- [ ] Today and Inbox are visible at the top through existing work-context entries.
- [ ] Planned/Upcoming, Planner, Calendar/Schedule, Search, and Habits appear before Projects/Tags where enabled.
- [ ] Projects and Tags remain reachable and expandable.
- [ ] Boards and plugins are still reachable below Projects/Tags.
- [ ] Help and Settings remain reachable at the bottom.
- [ ] Compact sidebar mode still shows icons without layout breakage.

### 4.2 Center Todo list shell

- [ ] Header reads as a Todo-focused task page, not a time-tracking dashboard.
- [ ] Metrics row fits inside the card and does not wrap awkwardly on desktop.
- [ ] Inline quick-add appears above the list and does not steal initial focus unexpectedly.
- [ ] Progress bar renders without overflow.
- [ ] Active-task section heading appears only when open task count is greater than zero.
- [ ] Empty state appears as a deliberate dashed card when there are no open tasks.
- [ ] Done, overdue, later-today, and repeat collapsible sections remain functional.
- [ ] Drag/drop still works for normal task ordering.

### 4.3 Task row interaction

- [ ] Clicking task row body selects the task and opens the right detail panel.
- [ ] Clicking the done toggle only toggles completion and does not open detail unexpectedly.
- [ ] Clicking title still allows title editing.
- [ ] Schedule button opens the schedule dialog.
- [ ] Deadline button opens the deadline dialog.
- [ ] Attachment/detail buttons do not trigger row-open propagation.
- [ ] Task row remains readable with metadata chips, due/deadline badges, and parent context.
- [ ] Hover-only controls remain discoverable without dominating idle rows.

### 4.4 Right detail panel

- [ ] Detail panel opens without navigating away from the task list.
- [ ] Detail order reads as title, due/schedule, deadline, repeat, tags, content panels, advanced metadata.
- [ ] Due/schedule row opens the schedule dialog.
- [ ] Deadline row opens the deadline dialog.
- [ ] Tags can still be edited.
- [ ] Notes panel can be focused and edited.
- [ ] Attachments remain addable/viewable.
- [ ] Time estimate remains reachable but visually secondary.
- [ ] Created/completed audit dates remain visible at the bottom.

### 4.5 Schedule/deadline dialogs

- [ ] Schedule dialog quick presets show icon plus label.
- [ ] Deadline dialog quick presets show icon plus label.
- [ ] Today, Tomorrow, Next Week, and Next Month presets still select the expected date.
- [ ] Time input still appears and clears correctly.
- [ ] Reminder select appears when a time is selected.
- [ ] Submit, remove/unschedule, and cancel buttons still work.

## 5. Mobile/compact checks

### 5.1 Mobile bottom nav

- [ ] Bottom nav appears only on small screens.
- [ ] Today, Planner, Panels, and Menu entries show icon plus label.
- [ ] Center add button remains visually primary and opens add-task bar.
- [ ] Active route styling remains visible.
- [ ] Labels truncate instead of overflowing on narrow screens.
- [ ] Safe-area spacing does not overlap OS home indicator on native/mobile contexts.

### 5.2 Mobile Todo list

- [ ] Header is not too tall on 390px width.
- [ ] Metrics grid uses compact columns and remains readable.
- [ ] Very narrow width falls back without horizontal overflow.
- [ ] Inline quick-add remains tappable.
- [ ] Task rows remain one-hand tappable.
- [ ] Row body tap opens detail; done toggle does not open detail.
- [ ] Empty state remains centered and readable.

### 5.3 Mobile detail and dialogs

- [ ] Detail panel/dialog behavior follows existing mobile right-panel behavior.
- [ ] Schedule and deadline preset chips remain tappable.
- [ ] Dialog content does not overflow horizontally.
- [ ] Keyboard/time input interaction remains usable.

## 6. Translation/i18n checks

- [ ] High-frequency labels use existing translation keys where available.
- [ ] Known remaining helper/example copy is acceptable for this checkpoint and tracked for a later i18n backlog.
- [ ] No new non-English-only translation keys were added without an English baseline file.

## 7. Regression checks

- [ ] Existing global add-task overlay still opens and closes.
- [ ] Inline add and global add do not conflict.
- [ ] Existing keyboard shortcuts for opening add/search/sidebar continue to work.
- [ ] Current task / selected task styling still appears.
- [ ] Moving done tasks to archive still works.
- [ ] Finish-day button still appears on Today when enabled.
- [ ] Backlog split remains usable for project views where backlog is enabled.

## 8. Pass/fail criteria

Pass when:

- All critical navigation, add, select/open detail, schedule, deadline, and complete flows work.
- Desktop and mobile layouts have no obvious horizontal overflow.
- Todo shell visually prioritizes personal task list usage.
- No existing project/tag/backlog/plugin access is lost.

Fail if:

- A primary task action is unreachable.
- A major route or nav section disappears unexpectedly.
- Mobile bottom nav overlaps core content or cannot be read.
- Row click opens detail when clicking explicit child controls like done/schedule/deadline.
- Schedule/deadline dialog submit/remove flows break.

## 9. Result recording template

```md
## Todo Shell Visual Smoke Results

Date:
Environment:
Viewport/device:
Build/branch:

### Summary

- Result: pass / fail / partial
- Blockers:
- Follow-up fixes:

### Evidence

- Desktop screenshot(s):
- Mobile screenshot(s):
- Notes:
```
