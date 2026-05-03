# Todo Shell Visual Smoke Results

Date: 2026-05-03
Environment: Angular dev server via `npm run startFrontend -- --host 127.0.0.1 --port 4300`; Playwright CLI with Chromium / Chrome for Testing.
Viewport/device: desktop viewport, then 390x844 mobile viewport.
Build/branch: local working tree; dev server compiled successfully on port 4300. Port 4200 was already in use, so it was not disturbed.

## Summary

- Result: **partial pass**.
- Blockers: none for continuing UI iteration.
- Follow-up fixes/checks:
  1. Row-body click needs a manual or coordinate-specific recheck: the automated Playwright row reference clicked the title area and focused inline title editing; shortcut `i` opened detail successfully. This does not prove the UI-1 row contract is broken, but it remains a follow-up visual/manual smoke item.
  2. Simple Todo onboarding preset hides some optional feature routes, so Planner/Schedule/Habits/Boards visibility should be rechecked with full feature flags enabled.
  3. Optional bundled plugin manifest 404s appear in dev console and are logged as non-blocking for this UI smoke.

## Evidence

Screenshots captured under `output/playwright/`:

- Desktop Todo shell: `output/playwright/todo-shell-desktop.png`
- Desktop detail panel: `output/playwright/todo-shell-desktop-detail.png`
- Schedule dialog preset chips: `output/playwright/todo-shell-schedule-dialog.png`
- Deadline dialog preset chips: `output/playwright/todo-shell-deadline-dialog.png`
- Mobile Todo shell/detail: `output/playwright/todo-shell-mobile.png`

Console observations:

- 8 dev-console 404 errors for optional bundled plugin manifests such as `assets/bundled-plugins/.../manifest.json`, each followed by an explicit "Optional built-in plugin manifest missing ... Skipping" warning.
- Angular animation warnings for `overflow` on `expandCollapse` appeared; no UI-blocking runtime crash was observed.

## Checklist results

### Desktop shell

- Left navigation: **Pass with caveat**. Today / Inbox / Planned / Search / Projects / Tags / Help / Settings were visible. Some full-feature entries were hidden by the selected simple Todo onboarding preset.
- Center Todo list shell: **Pass**. Todo header, inline quick-add, metrics, section heading, task list card, and progress indicator rendered without obvious layout breakage.
- Inline quick-add: **Pass**. Added `明天 15:00 写同步方案 #计划`; confirm-new-tag dialog appeared for `#计划`, OK created the tag/task.
- Task metadata chips: **Pass**. Inbox and `计划` chips rendered as readable row metadata.
- Right detail panel: **Pass via keyboard shortcut**. `i` opened the selected task detail panel; dense metadata rows and content panels were visible.
- Row body opens detail: **Partial / needs recheck**. Automated row ref targeted the title text and focused inline editing instead of opening detail. Need manual click on non-title row body/blank row area.

### Dialogs

- Schedule dialog: **Pass**. Preset chips rendered as labeled buttons: `安排至今天`, `安排至明天`, `安排至下周`, `安排至下个月`; calendar and time input remained visible.
- Deadline dialog: **Pass**. Preset chips rendered as labeled buttons: `今天`, `明天`, `下周`, `下个月`; calendar, time input, submit/cancel actions remained visible.

### Mobile / compact

- Mobile bottom nav: **Pass**. 390px viewport showed icon+label buttons for Today, Planner, center add, side panel menu, and project menu.
- Mobile Todo list density: **Pass**. Header, metrics, inline quick-add, and task row remained readable without obvious horizontal overflow.
- Mobile detail behavior: **Pass with existing behavior**. Selected task detail appeared as a mobile dialog/panel; detail rows remained readable.

### i18n / copy

- High-frequency labels: **Pass for current scope**. Previously changed labels were rendered through existing translation keys where available.
- Remaining helper/example Chinese copy: **Accepted as known backlog** because this checkout does not expose an editable `en.json` baseline for adding new keys.

## Stop condition

The UI-11 smoke checklist is now executed enough to guide the next development slice. There is no runtime blocker; the next safest SOP step is to address the one concrete partial item: row-body click/detail-open recheck or fix.

## Follow-up fix verification: UI-13 row/title click boundary

Date: 2026-05-03

Change verified:

- Unselected task titles now render readonly in the list, so the first click on title text behaves like a row-body click and opens/selects the task detail panel.
- Once the task is selected, the title becomes editable again, so a second click on the selected task title focuses inline title editing.
- Re-clicking an already selected row no longer toggles the selected task off through duplicate row-selection dispatches.

Validation evidence:

- `npm run checkFile src/app/features/tasks/task/task.component.ts` passed.
- `npm run checkFile src/app/features/tasks/task/task.component.html` passed.
- `npm run checkFile src/app/features/tasks/task/task-row-click-contract.spec.ts` passed.
- `npm run test:file src/app/features/tasks/task/task-row-click-contract.spec.ts` built the Angular browser bundle but Karma could not launch because no Chrome binary is configured and `CHROME_BIN` is unset.
- Playwright smoke recheck: clicked title text for an unselected task and the right detail panel opened.
- Playwright smoke recheck: clicked the selected title again and the inline title textbox focused for editing.

Additional screenshot:

- `output/playwright/todo-shell-row-title-opens-detail-after-fix.png`

Updated result:

- Row body/title boundary: **Pass for current desktop smoke**.
- Remaining caveats from the original smoke still apply: optional bundled plugin manifest 404s in dev console, and full-feature navigation should be rechecked outside the simple Todo preset.
