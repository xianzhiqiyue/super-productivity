# Todo Reference Desktop Redesign Analysis

Date: 2026-05-03
Scope: desktop only; mobile intentionally excluded for this pass.
Reference images:

- `docs/design/屏幕截图 2026-05-03 145833.png`
- `docs/design/屏幕截图 2026-05-03 145927.png`
- `docs/design/屏幕截图 2026-05-03 145946.png`
- `docs/design/屏幕截图 2026-05-03 150013.png`
- `docs/design/屏幕截图 2026-05-03 150125.png`

## Target product shape inferred from screenshots

The target is not only a plain TickTick-like list. It is a desktop personal todo app with these stable layout rules:

1. Persistent left navigation rail.
2. Large, quiet white/very-light-gray work canvas.
3. Top quick-add input as the primary creation surface.
4. Optional right task detail drawer.
5. Persistent bottom focus/timer bar.
6. Calendar/month overview as a first-class route.
7. Metrics/dashboard page with centered cards.
8. Settings as a large modal overlay over the existing shell.

## Global visual language

- Background: app canvas uses very light gray; content cards and panels are mostly white.
- Accent color: teal is the primary action/accent color.
- Density: very compact navigation and list rows; task rows are low-height and mostly text-first.
- Borders: subtle 1px separators; low shadow usage.
- Corners: small radius on inputs/cards/buttons, not large rounded cards.
- Typography: understated; nav labels and task text are small; headings are not oversized.
- Empty space: large open desktop canvas is acceptable and intentional.

## Desktop structure to implement

### 1. Left navigation

Reference behavior:

- App name/top brand at top left.
- Search input below brand.
- Primary fixed routes: Day Todo, Recently Todo, Schedule Overview, Inbox, Data Dashboard.
- Category list with colored dot markers.
- Tag section below categories.
- Done and Trash actions at bottom.
- Selected route uses a light gray highlight pill/rect.

Repo mapping:

- `src/app/core-ui/magic-side-nav/magic-side-nav.component.*`
- `src/app/core-ui/magic-side-nav/nav-item/*`
- `src/app/core-ui/magic-side-nav/magic-nav-config.service.ts`

Needed changes:

- Keep the existing nav data model, but visually tune the side nav to match the reference: lighter background, smaller row height, compact search, colored-dot category treatment, and subdued selected row.
- Rename/reorder desktop nav labels only if translation/key policy is resolved; otherwise adjust layout first.
- Keep existing routes instead of creating a new navigation system.

### 2. Day Todo / main list view

Reference behavior:

- Top date strip with days and selected day.
- Quick-add input below the date strip.
- Main list is very sparse: a selected task row uses a pale teal full-width band.
- Task detail drawer opens on the right.
- The center canvas intentionally has a lot of blank space.

Repo mapping:

- `src/app/features/work-view/work-view.component.*`
- `src/app/features/tasks/task/task.component.*`
- `src/app/features/tasks/task-detail-panel/task-detail-panel.component.*`
- `src/app/core-ui/main-header/*`

Needed changes:

- Replace current card-heavy Todo shell with a flatter full-canvas list layout for desktop.
- Add/enable a desktop date strip above quick-add for Today context.
- Reduce metrics cards/sidebar helper panels in Day Todo; reference does not show them.
- Task row selected state should become a broad pale teal band.
- Keep inline add as top quick-add, not a floating/card-heavy command panel.
- Detail drawer should remain right-side and narrower/lighter.

### 3. Schedule Overview / calendar month route

Reference behavior:

- Full-month grid fills nearly all available width/height.
- Weekday header is compact.
- Month navigation sits top right with previous/next arrows and current month label.
- Events are tiny gray bars inside day cells.
- Today/selected day has a teal outline.
- A filter/sort/settings popover exists near top right.

Repo mapping:

- `src/app/features/schedule/schedule/schedule.component.*`
- `src/app/features/schedule/schedule-month/schedule-month.component.*`
- `src/app/features/schedule/schedule-event/schedule-event.component.*`
- `src/app/features/schedule/schedule.service.ts`

Needed changes:

- Make month view the visual priority for the Schedule route.
- Tune `schedule-month` grid density, event pills, borders, and selected-day outline.
- Add or restyle top-right controls/popover to match the reference menu.
- Avoid changing scheduling data logic in this visual pass.

### 4. Metrics / Data Dashboard

Reference behavior:

- Left nav stays visible.
- Page top has tabs: yesterday summary, task stats, pomodoro stats, weekly report.
- Content is centered, max-width around the middle of the viewport.
- Two colored KPI cards at top.
- White chart cards stacked vertically with generous spacing.

Repo mapping:

- `src/app/pages/metric-page/metric-page.component.*`
- `src/app/features/metric/metric.component.*`
- `src/app/pages/daily-summary/*`

Needed changes:

- Restyle metrics page into centered dashboard cards.
- Use teal/red KPI summary cards.
- Keep existing metric data services; change presentation only.
- Add tab-like top nav if current metric page lacks it, or reuse existing routing/tabs if available.

### 5. Settings

Reference behavior:

- Settings appears as a large modal overlay on top of the shell.
- Left nav/background is dimmed.
- Modal has top tabs and dense form rows.
- White panel with subtle radius, close icon at top right.

Repo mapping:

- `src/app/pages/config-page/config-page.component.*`
- `src/app/features/config/*`
- Settings entry from `magic-nav-config.service.ts` / side nav actions.

Needed changes:

- Treat settings visually as a desktop overlay/dialog rather than a normal full route, if current architecture allows.
- If route-to-dialog is too invasive, first mimic the overlay using route-level page styling: constrained white panel, dimmed shell-like background, top tabs, close/back affordance.
- Keep existing config form fields; style density and modal chrome first.

### 6. Bottom focus/timer bar

Reference behavior:

- A persistent bottom bar spans the full content width.
- Left area shows current work state and completed count.
- Center shows large `25:00` timer and sound label.
- Right shows teal focus/play button.

Repo mapping:

- `src/app/core-ui/main-header/play-button/*`
- `src/app/core-ui/main-header/focus-button/*`
- existing global layout/bottom panel components need confirmation before implementation.

Needed changes:

- Add or restyle a desktop-only bottom focus bar.
- Keep existing timer/focus logic; only relocate/present it according to reference.
- This should be a later slice because it touches global layout.

## Recommended implementation order

1. Desktop shell foundation: side nav + global spacing + light theme density.
2. Day Todo page flattening: date strip, quick-add placement, remove card-heavy dashboard feel, selected row band.
3. Right detail drawer visual match.
4. Schedule month view visual match.
5. Metrics dashboard visual match.
6. Settings overlay visual match.
7. Bottom focus/timer bar.

## Guardrails

- Do not implement mobile changes in this pass.
- Prefer visual/styling and template composition changes before state/data changes.
- Keep existing NgRx/task/schedule/metric services intact.
- For SCSS edits, read `docs/styling-guide.md` first and run `npm run checkFile` for every modified TS/SCSS/HTML file.
- Translation changes need the existing `T` key policy; do not add non-English-only keys.

## Implementation checkpoint: desktop side nav visual foundation

Date: 2026-05-03

Implemented the first low-risk desktop visual alignment slice:

- Side nav background now uses the app's light canvas surface rather than a raised card surface.
- Removed heavy side-nav shadow so the left rail reads closer to the quiet reference shell.
- Brand area is more compact and text-led.
- Nav rows are denser, with subtler selected-row treatment and teal icon emphasis.
- Task counters now render as compact circular badges, matching the reference's small count indicators.
- Separators span the rail more like section dividers in the reference screenshots.

Changed files:

- `src/app/core-ui/magic-side-nav/magic-side-nav.component.scss`
- `src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss`

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.scss` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss` passed.
- Desktop visual smoke screenshot: `output/playwright/desktop-side-nav-reference-pass.png`.

Remaining design gaps for later slices:

- Search input is not yet restored into the side nav header.
- Header actions like refresh/more are not yet represented.
- Category/tag section headers still follow the existing tree component structure rather than the exact reference copy/layout.
- Done/trash bottom actions are still subject to the existing nav configuration and feature visibility.

## Implementation checkpoint: desktop side nav search and header actions

Date: 2026-05-03

Implemented the second side-nav alignment slice from the reference screenshots:

- Added a compact header action cluster beside the app title.
- Added a top search entry directly below the brand/header area, using the existing search translation key.
- Search entry routes to the existing `/search` page and preserves current search-page behavior.
- Header menu provides quick access to search, sync-now, and settings using existing routes/services.
- Sync header action is disabled when sync is not configured/ready, avoiding unsafe calls to sync without a provider.

Changed files:

- `src/app/core-ui/magic-side-nav/magic-side-nav.component.ts`
- `src/app/core-ui/magic-side-nav/magic-side-nav.component.html`
- `src/app/core-ui/magic-side-nav/magic-side-nav.component.scss`

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.scss` passed.
- Desktop screenshot: `output/playwright/desktop-side-nav-search-actions-pass.png`.
- Playwright interaction smoke: clicked the side-nav search entry and navigated to `/#/search`; search input was focused.

Remaining side-nav reference gaps:

- The refresh icon currently maps to sync readiness; a separate local refresh/reload behavior can be added later if product direction requires it.
- More-menu contents are pragmatic existing actions, not a full one-to-one clone of the reference menu.
- Category/tag section visuals still need a dedicated polish pass.

## Implementation checkpoint: Day Todo desktop flat shell first pass

Date: 2026-05-03

Implemented the first Day Todo flattening slice from the desktop reference screenshots:

- Replaced the card-heavy Today header with a compact desktop date strip.
- Moved the inline quick-add input to the top of the work canvas, directly under the date strip.
- Removed the visible dashboard-style metric cards from the primary Day Todo path.
- Hid the right helper/sidebar card area for this desktop Day Todo pass.
- Flattened the main task-list container by removing its card border, radius, and elevation.
- Changed selected/current task row treatment toward a full-width pale teal band.
- Kept task data, task grouping, overdue/later/done panels, finish-day behavior, and add-task behavior intact.

Changed files:

- `src/app/features/work-view/work-view.component.ts`
- `src/app/features/work-view/work-view.component.html`
- `src/app/features/work-view/work-view.component.scss`

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.
- Desktop screenshot: `output/playwright/day-todo-desktop-flat-first-pass.png`.

Remaining Day Todo design gaps:

- Date-strip arrows are visual placeholders and do not yet navigate dates.
- The date strip uses generated local day labels but does not yet bind to a multi-day planning route/state.
- Empty-state content is still more illustrative than the sparse reference; it can be reduced in a follow-up pass.
- Top global header and bottom focus/timer bar still need separate alignment slices.

## Implementation checkpoint: Day Todo sparse empty canvas

Date: 2026-05-03

Continued the Day Todo desktop flattening work by simplifying the empty state:

- Removed the suggestion buttons from the empty task canvas.
- Removed the explanatory helper paragraph from the empty state.
- Changed the empty state from a centered dashed card into a small, quiet inline prompt near the top of the task canvas.
- Removed the extra empty-state add-more button so the top quick-add remains the single primary creation surface.

Changed files:

- `src/app/features/work-view/work-view.component.html`
- `src/app/features/work-view/work-view.component.scss`

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.
- Desktop screenshot: `output/playwright/day-todo-desktop-empty-canvas-pass.png`.

Remaining Day Todo design gaps:

- The empty prompt still has an icon and can be reduced further if an even more literal blank-canvas match is desired.
- The top global header and bottom focus/timer bar are still not aligned with the reference screenshots.
- Date-strip navigation remains visual-only.

## Implementation checkpoint: right task detail drawer visual alignment

Date: 2026-05-03

Aligned the selected-task right panel more closely with the desktop reference drawer:

- Converted the detail panel from stacked card blocks into a white drawer surface with a left divider.
- Removed per-row shadows/radii so metadata reads as simple horizontal rows.
- Made the task title area a compact top section with a bottom divider instead of a raised card.
- Muted metadata labels/icons and kept values clearer on the right.
- Kept all task-detail data, expansion panels, edit buttons, schedule/deadline/repeat/tag/subtask/note behavior intact.

Changed files:

- `src/app/features/tasks/task-detail-panel/task-detail-panel.component.scss`
- `src/app/features/tasks/task-detail-panel/task-additional-info-item/task-detail-item.component.scss`

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/features/tasks/task-detail-panel/task-detail-panel.component.scss` passed.
- `npm run checkFile src/app/features/tasks/task-detail-panel/task-additional-info-item/task-detail-item.component.scss` passed.
- Playwright smoke created a task, selected it, and opened the right detail drawer.
- Desktop screenshot: `output/playwright/right-detail-desktop-reference-pass.png`.

Known gaps:

- The drawer still uses the existing task-detail component order; it does not yet implement the reference's exact bottom action bar.
- The top completion/tag affordances are existing controls rather than a one-to-one visual clone.
- Dev-server console still reports optional built-in plugin manifest 404s; the app logs these as skipped optional plugins and the detail smoke path continued successfully.

## Implementation checkpoint: desktop bottom focus/status bar shell

Date: 2026-05-03

Moved the existing desktop header action strip toward the bottom-bar pattern shown in the reference screenshots:

- Reordered the desktop app shell so the main route canvas sits above the action/status strip.
- Kept the existing play/focus/add/sync/side-panel button sources instead of introducing parallel timer logic.
- Restyled the action strip as a quieter white bottom bar with a top divider.
- Reduced icon-button chrome so the bottom controls read like a lightweight persistent status bar.
- Left mobile bottom navigation behavior untouched.

Changed files:

- `src/app/app.component.scss`
- `src/app/core-ui/main-header/main-header.component.scss`

Validation evidence:

- Read `docs/styling-guide.md` before SCSS changes.
- `npm run checkFile src/app/app.component.scss` passed.
- `npm run checkFile src/app/core-ui/main-header/main-header.component.scss` passed.
- Playwright smoke opened the Today route, dismissed the onboarding preset/hint, and captured the bottom bar.
- Desktop screenshot: `output/playwright/desktop-bottom-focus-bar-clean-pass.png`.

Known gaps:

- In the simple todo preset, time tracking and focus controls are feature-hidden, so the smoke screenshot only shows the controls enabled by that preset.
- The bar still uses the existing main-header component composition; a later pass can split this into a dedicated desktop status-bar component if needed.
- Dev-server console still reports optional built-in plugin manifest 404s after onboarding preset selection; these are logged by the app as skipped optional plugins.

## Implementation checkpoint: desktop date-strip navigation

Date: 2026-05-03

Made the desktop Day Todo date strip interactive instead of visual-only:

- Added selected-date state driven by the route query parameter `date=YYYY-MM-DD`.
- Wired left/right arrows to move the selected day backward/forward.
- Wired day-number buttons in the strip to jump to that date.
- Updated the visible date label and selected-day highlight from the selected date.
- Kept task persistence and Today virtual-tag membership unchanged; this slice changes the date-strip shell state, not the task filtering model.

Changed files:

- `src/app/features/work-view/work-view.component.ts`
- `src/app/features/work-view/work-view.component.html`
- `src/app/features/work-view/work-view.component.scss`

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.scss` passed.
- Playwright smoke clicked the next-date arrow and verified URL `/#/tag/TODAY/tasks?date=2026-05-04` plus label `5月4日周一`.
- Desktop screenshot: `output/playwright/desktop-date-strip-navigation-pass.png`.

Known gaps:

- The selected date does not yet filter tasks for arbitrary days; Today virtual-tag membership still follows the app's logical today model.
- Quick-add chips still default to Today until the future-day task projection/add behavior is designed.

## Implementation checkpoint: selected-date task projection

Date: 2026-05-03

Extended the interactive date strip so future selected dates can show their own due-task projection:

- Added Today-list-only projection mode when `date=YYYY-MM-DD` is present.
- Filtered the list from all task-with-subtask data by `dueDay` or `dueWithTime` matching the selected date.
- Hid Today-specific overdue/later/repeat/finish-day panels while viewing a non-today projection to avoid mixing unrelated sections.
- Wired the top quick-add bar's `planForDay` to the selected date, so tasks added from a future-date view default to that future day.
- Preserved Today virtual-tag membership and storage model; this is a view projection plus quick-add default, not a migration.

Changed files:

- `src/app/features/work-view/work-view.component.ts`
- `src/app/features/work-view/work-view.component.html`

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- Playwright smoke opened `/#/tag/TODAY/tasks?date=2026-05-04`, added `未来日期投影测试`, and observed it in the selected-date list.
- Console add-task payload showed `dueDay: 2026-05-04`.
- Desktop screenshot: `output/playwright/desktop-date-projection-task-list-pass.png`.

Known gaps:

- Manual sorting for projected future-day task lists is disabled in this slice.
- The projection is currently scoped to the Today route/date strip; project-specific arbitrary-day projections are not designed yet.

## Implementation checkpoint: projected-date copy cleanup

Date: 2026-05-03

Cleaned up user-facing copy for selected-date projections so future-day views no longer read like Today-only pages:

- Added a short selected-date label derived from the current date-strip selection.
- Changed progress copy from static “今日进度” to selected-date progress.
- Changed future-date empty state to include the selected full date, e.g. `5月5日周二 · 没有计划任务`.
- Changed the hidden/secondary tools copy to derive “new task”, current-view, and summary labels from the selected date.
- Kept route state, projection logic, and quick-add behavior unchanged from UI-21.

Changed files:

- `src/app/features/work-view/work-view.component.ts`
- `src/app/features/work-view/work-view.component.html`

Validation evidence:

- `npm run checkFile src/app/features/work-view/work-view.component.ts` passed.
- `npm run checkFile src/app/features/work-view/work-view.component.html` passed.
- Playwright smoke opened `/#/tag/TODAY/tasks?date=2026-05-05` and verified empty copy `5月5日周二 · 没有计划任务`.
- Desktop screenshot: `output/playwright/desktop-date-projection-copy-pass.png`.

Known gaps:

- Some Today labels remain in global navigation/sidebar because those are route names, not selected-date projection copy.
- The desktop tools sidebar is currently visually hidden by the Day Todo shell; its copy was still updated to avoid stale text if re-enabled.

## Implementation checkpoint: schedule month reference shell first pass

Date: 2026-05-03

After user feedback that the previous Day Todo path was structurally off, reset the primary visual target to `docs/design/屏幕截图 2026-05-03 145833.png` and started a structure-level month schedule pass:

- Changed Schedule default view from week to month when no saved time-view preference exists.
- Rebuilt the schedule top bar toward the reference: wide command input, compact tool buttons, and month navigation grouped on the right.
- Changed month grid to fill the main canvas instead of behaving like a compact embedded calendar.
- Reduced cell chrome and event chrome toward the flat, dense reference calendar.
- Kept existing schedule data mapping, events, month/week switching, and navigation behavior.

Changed files:

- `src/app/features/schedule/schedule/schedule.component.ts`
- `src/app/features/schedule/schedule/schedule.component.html`
- `src/app/features/schedule/schedule/schedule.component.scss`
- `src/app/features/schedule/schedule-month/schedule-month.component.scss`
- `src/app/features/schedule/schedule-event/schedule-event.component.scss`

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule/schedule.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.scss` passed.
- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.scss` passed.
- `npm run checkFile src/app/features/schedule/schedule-event/schedule-event.component.scss` passed.
- Restarted local frontend at `http://127.0.0.1:4300/` after the previous dev server was down.
- Playwright smoke opened `/#/schedule`, selected the simple todo onboarding preset, and captured the month shell.
- Screenshot: `output/playwright/schedule-month-reference-shell-clean-pass.png`.

Known gaps against the 145833 reference:

- Left nav labels/routes are still Super Productivity/Todo shell labels, not the exact reference taxonomy (`Day Todo`, `最近待办`, `日程概览`, etc.).
- Month title uses app locale/current month (`五月 2026`) rather than the reference's exact `2026 年 2月` sample state.
- Empty schedule has no seeded events in smoke data, so event-row density is not yet visually comparable.
- Bottom bar still uses the existing global action strip rather than the reference's full pomodoro/status bar layout.

## Implementation checkpoint: side navigation reference taxonomy pass

Date: 2026-05-03

Continued the structure-level correction against `docs/design/屏幕截图 2026-05-03 145833.png` by aligning the desktop left navigation with the reference taxonomy instead of keeping the original Super Productivity menu order:

- Changed the brand title to `夏知雨` and added compact sync / more actions in the nav header.
- Added the reference-style search row directly under the brand.
- Replaced the primary nav items with `Day Todo`, `最近待办`, `日程概览`, `待办箱`, and `数据复盘`.
- Kept `日程概览` visible even when the simple-todo preset disables the original scheduler feature, because the reference navigation requires that entry.
- Renamed the expandable sections to `分类` and `标签`.
- Moved the bottom actions toward `已达成` and `回收站` and removed the visible help/settings/plugin tail from the reference nav list; settings remains available from the header more menu.
- Narrowed the default desktop nav width to the reference-like 216px and softened item/active styling.

Changed files:

- `src/app/core-ui/magic-side-nav/magic-nav-config.service.ts`
- `src/app/core-ui/magic-side-nav/magic-side-nav.component.html`
- `src/app/core-ui/magic-side-nav/magic-side-nav.component.scss`
- `src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss`

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/magic-nav-config.service.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.scss` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss` passed.
- Local frontend rebuilt successfully at `http://127.0.0.1:4300/`.
- Playwright opened `/#/schedule`, selected the simple todo preset, cleared old sidebar width storage, and captured the updated shell.
- Screenshot: `output/playwright/side-nav-reference-taxonomy-pass-clean.png`.

Known gaps against the 145833 reference:

- `分类` / `标签` content still depends on existing project/tag data, so the smoke screenshot does not yet show the same populated category/tag rows as the design image.
- The `待办箱` count badge from the reference is not implemented on the route item yet.
- The bottom action routes are visual placeholders pointing to existing history views; a dedicated recycle-bin destination still needs product/backlog work.
- Main header still shows the app-level `计划` label and existing bottom action strip; those belong to the next schedule-shell refinement slice.

## Implementation checkpoint: schedule nav title and inbox badge refinement

Date: 2026-05-03

Refined two visible mismatches from the previous navigation pass:

- The schedule route footer/header label now reads `日程概览` instead of the broader original `计划`, matching the reference navigation semantics.
- `待办箱` now remains a real work-context navigation item while displaying the reference label override, so its open-task count badge is visible again.
- Reused the existing work-context task-count computation instead of adding a parallel badge implementation.

Changed files:

- `src/app/core-ui/main-header/page-title/page-title.component.ts`
- `src/app/core-ui/magic-side-nav/magic-nav-config.service.ts`
- `src/app/core-ui/magic-side-nav/magic-side-nav.component.html`
- `src/app/core-ui/magic-side-nav/nav-item/nav-item.component.html`

Validation evidence:

- `npm run checkFile src/app/core-ui/main-header/page-title/page-title.component.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-nav-config.service.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.html` passed.
- Local frontend rebuilt successfully.
- Playwright snapshot showed `待办箱` with count `4` and the schedule page label `日程概览`.
- Screenshot: `output/playwright/schedule-nav-title-inbox-count-clean-pass.png`.

Known gaps against the 145833 reference:

- Count styling is still the existing compact gray badge, not yet pixel-matched to the reference.
- The bottom bar still uses the original global action controls; only the schedule label was corrected in this slice.
- Category/tag rows still need representative populated data and color-dot treatment.

## Implementation checkpoint: all-tags structural entry and empty-tree cleanup

Date: 2026-05-03

Reduced the empty-sidebar gap against the 145833 reference without seeding fake user data:

- Added support for static leading rows inside nav tree sections.
- Added `所有标签` as a leading row under the `标签` section so the section no longer looks empty when no user tags exist.
- Hid empty `tree-dnd` output when a tree section has no real nodes, avoiding blank tree chrome below the section.
- Kept real tag/project trees unchanged; user-created tags still render below the static entry.

Changed files:

- `src/app/core-ui/magic-side-nav/magic-side-nav.model.ts`
- `src/app/core-ui/magic-side-nav/magic-nav-config.service.ts`
- `src/app/core-ui/magic-side-nav/nav-list/nav-list-tree.component.html`
- `src/app/core-ui/magic-side-nav/nav-list/nav-list-tree.component.scss`

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/magic-side-nav.model.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/magic-nav-config.service.ts` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-list/nav-list-tree.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-list/nav-list-tree.component.scss` passed.
- Local frontend rebuilt successfully after the previous dev-server session exited and was restarted.
- Playwright snapshot showed `所有标签` under `标签`, plus existing `待办箱` count and `日程概览` labels.
- Screenshot: `output/playwright/side-nav-all-tags-entry-clean-pass.png`.

Known gaps against the 145833 reference:

- `所有标签` currently routes to the existing search page as a safe placeholder; a dedicated all-tags view is not implemented yet.
- Category rows are still real project data only, so the smoke screenshot has no populated category list.
- Tag/category color-dot treatment is still inherited from current work-context icons rather than the reference’s exact colored-dot taxonomy.

## Implementation checkpoint: taxonomy color-dot row styling

Date: 2026-05-03

Prepared the project/tag taxonomy rows for the reference screenshot's colored-dot visual language:

- Work-context nav rows with a real project/tag color now render their icon as a compact colored dot instead of a Material label/project icon.
- Inbox / Today / uncolored rows keep their existing icons, so primary navigation and system rows are not affected.
- Active/hover styling was adjusted so colored dots keep their entity color instead of being overwritten by the active primary color.
- This is a data-preserving visual change only; no project/tag data, routing, drag/drop, or count logic changed.

Changed files:

- `src/app/core-ui/magic-side-nav/nav-item/nav-item.component.html`
- `src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss`

Validation evidence:

- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.html` passed.
- `npm run checkFile src/app/core-ui/magic-side-nav/nav-item/nav-item.component.scss` passed.
- Local frontend rebuilt successfully.
- Playwright smoke confirmed the existing schedule sidebar structure still renders (`日程概览`, `待办箱`, `所有标签`).
- Screenshot: `output/playwright/side-nav-taxonomy-dot-style-ready-pass.png`.

Known validation gap:

- The current smoke data does not include visible colored user tags/projects, so the screenshot proves no sidebar regression but not a populated colored-dot comparison. A reference/demo-data slice is still needed for pixel-level taxonomy QA.

## Implementation checkpoint: schedule reference focus footer

Date: 2026-05-03

Aligned the desktop `/schedule` bottom bar with the 145833 reference's pomodoro/status footer:

- Replaced the normal desktop header controls on the schedule route with a reference-style footer only for `/schedule` desktop.
- Added left status copy: `待开始` plus `今日番茄收成：N` from the existing focus-session metric summary.
- Added center pomodoro time using the configured pomodoro duration or active session remaining time.
- Added a compact `白噪音` control placeholder and a right-side `番茄专注` button that opens the existing focus overlay.
- Kept other routes on the existing main-header behavior to avoid global regressions.

Changed files:

- `src/app/core-ui/main-header/main-header.component.html`
- `src/app/core-ui/main-header/main-header.component.ts`
- `src/app/core-ui/main-header/main-header.component.scss`

Validation evidence:

- `npm run checkFile src/app/core-ui/main-header/main-header.component.html` passed.
- `npm run checkFile src/app/core-ui/main-header/main-header.component.ts` passed.
- `npm run checkFile src/app/core-ui/main-header/main-header.component.scss` passed.
- Local frontend rebuilt successfully.
- Playwright snapshot confirmed `待开始`, `今日番茄收成：0`, `25:00`, `白噪音`, and `番茄专注` render on `/#/schedule`.
- Screenshot: `output/playwright/schedule-reference-focus-footer-pass.png`.

Known gaps against the 145833 reference:

- `白噪音` is still a visual placeholder; it does not yet open a white-noise picker.
- The `番茄专注` entry opens the existing focus overlay rather than starting a session inline from the footer.
- The footer uses current theme tokens, so exact color values are close but not pixel-sampled from the reference.

## Implementation checkpoint: schedule month selector reference format

Date: 2026-05-03

Aligned the schedule month selector with the 145833 reference header:

- Month title now uses Chinese year-month structure: `yyyy 年 M月` instead of the previous locale order such as `五月 2026`.
- Added a `calendar_month` icon inside the month selector when in month view.
- Kept week view range formatting unchanged.

Changed files:

- `src/app/features/schedule/schedule/schedule.component.ts`
- `src/app/features/schedule/schedule/schedule.component.html`
- `src/app/features/schedule/schedule/schedule.component.scss`

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule/schedule.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.scss` passed.
- Local frontend rebuilt successfully.
- Playwright snapshot confirmed `calendar_month` and `2026 年 5月` are rendered, and the old `五月 2026` text is gone.
- Screenshot: `output/playwright/schedule-month-title-reference-pass.png`.

Known gaps against the 145833 reference:

- The reference screenshot uses sample month `2026 年 2月`; the app correctly shows the current/selected month instead of forcing sample data.
- Month picker behavior is still the existing previous/next navigation, not a full calendar picker dropdown.

## Implementation checkpoint: schedule month secondary lunar date labels

Date: 2026-05-03

Matched another visible detail from the 145833 calendar reference: each month cell now shows a muted secondary Chinese-calendar date beside the Gregorian day number.

What changed:

- Added a lightweight secondary day label to the month-cell header.
- Used the browser `Intl.DateTimeFormat` Chinese calendar (`zh-CN-u-ca-chinese`) so no new dependency or bundled lunar table is needed.
- Normal lunar days render as compact labels such as `十七`, `廿一`, `初二`; the first lunar day of a month renders the lunar month label such as `四月`.
- Kept the label hidden on extra-small layouts so mobile density is not worsened while the current desktop redesign remains the priority.

Changed files:

- `src/app/features/schedule/schedule-month/schedule-month.component.ts`
- `src/app/features/schedule/schedule-month/schedule-month.component.html`
- `src/app/features/schedule/schedule-month/schedule-month.component.scss`

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule-month/schedule-month.component.scss` passed.
- Playwright snapshot on `http://127.0.0.1:4300/#/schedule` confirmed `2026 年 5月` plus secondary labels including `十七`, `廿一`, `四月`, and `初二`.
- Screenshot: `output/playwright/schedule-month-lunar-secondary-pass.png`.

Known gaps against the 145833 reference:

- Exact holiday/festival markers are not implemented; this only adds lunar date labels.
- The labels depend on runtime browser support for `Intl` Chinese calendar formatting.
- The screenshot still uses the current selected month/data state rather than a forced February 2026 reference fixture.

## Implementation checkpoint: schedule month selector menu

Date: 2026-05-03

Improved the month header interaction so the reference-style month title is now a real month selection entry instead of only a label between previous/next arrows.

What changed:

- Converted the month title into a clickable control with `calendar_month`, `yyyy 年 M月`, and a dropdown caret.
- Added a Material menu with `回到本月` plus the next 12 month options.
- Marked the active month with a checked radio icon and inactive months with an unchecked radio icon.
- Selecting the current month resets to the existing today/current-month mode; selecting a future month jumps the grid to that month.
- Kept week-view title behavior unchanged.

Changed files:

- `src/app/features/schedule/schedule/schedule.component.ts`
- `src/app/features/schedule/schedule/schedule.component.html`
- `src/app/features/schedule/schedule/schedule.component.scss`

Validation evidence:

- `npm run checkFile src/app/features/schedule/schedule/schedule.component.ts` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.html` passed.
- `npm run checkFile src/app/features/schedule/schedule/schedule.component.scss` passed.
- Local frontend rebuilt successfully on `http://127.0.0.1:4300/`.
- Playwright snapshot confirmed the header button `选择月份`, menu item `回到本月`, active `2026 年 5月`, and future option `2026 年 6月`.
- Playwright selection smoke confirmed choosing `2026 年 6月` updates the header to `2026 年 6月`.
- Screenshot: `output/playwright/schedule-month-selector-menu-pass.png`.

Known gaps against the 145833 reference:

- The reference screenshot does not show the opened menu, so menu styling follows current Material defaults rather than a screenshot-matched popup design.
- The menu lists a rolling 12-month future window; it is not yet a full year/month calendar picker.
