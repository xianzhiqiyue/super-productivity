# Project Initialization Roadmap

**Date:** 2026-04-27

## Goal

Initialize the product pivot from upstream Super Productivity into a Chinese-first, cross-platform, local-first personal todo app with Obsidian integration and a future AITodo merge path.

## Phase 0: Positioning and process baseline

Status: initialized.

Artifacts:

- `docs/project-profile.md`
- `docs/SOP.md`
- `docs/requirements/2026-04-27-personal-todo-obsidian-brief.md`
- `docs/plans/2026-04-27-project-initialization-roadmap.md`
- `docs/plans/2026-04-27-ticktick-feature-gap-todo.md`

## Phase 1: Subtraction audit

Objective: decide what to keep, hide, simplify, or remove from the current app.

Tasks:

1. Inventory current visible features and navigation.
2. Mark features as core, advanced, hide-by-default, plugin-only, or removal candidate.
3. Identify risky removals that affect sync/data compatibility.
4. Produce a simplification plan before code changes.

Expected output:

- `docs/plans/<date>-subtraction-audit.md`

## Phase 2: Obsidian integration design

Objective: choose the first safe Obsidian integration mode.

Tasks:

1. Compare import/export, vault watch, daily-note extraction, and Markdown-as-source-of-truth options.
2. Define task Markdown schema and conflict behavior.
3. Define safe write strategy: preview, dry-run, backup, or append-only first.
4. Identify whether AITodo's Obsidian-native pieces can be reused.

Expected outputs:

- `docs/requirements/<date>-obsidian-integration-brief.md`
- `docs/decisions/<date>-obsidian-integration-mode.md`

## Phase 3: Chinese-first UX baseline

Objective: make the product feel native for Chinese users.

Tasks:

1. Audit current i18n and Chinese locale state.
2. Define Chinese task parsing examples and date phrase requirements.
3. Define Chinese onboarding and empty-state copy guidelines.
4. Decide whether default locale for this fork should be Chinese.

Expected output:

- `docs/requirements/<date>-chinese-ux-brief.md`

## Phase 4: UI redesign foundation

Objective: create a clean visual system aligned with the provided reference image.

Tasks:

1. Read `docs/styling-guide.md` and current theme architecture.
2. Define dashboard information architecture.
3. Define navigation simplification.
4. Create first UI slice plan: shell/dashboard or Today page.
5. Add screenshot-based visual acceptance criteria.

Expected outputs:

- `docs/plans/<date>-ui-redesign-foundation.md`
- Optional visual reference assets or annotated screenshots under `docs/design/`

## Phase 5: AITodo fusion plan

Objective: plan integration with the existing AITodo project without merging blindly.

Tasks:

1. Document AITodo current features, API, data model, and Obsidian behavior.
2. Map AITodo capabilities to this app's target architecture.
3. Decide first integration slice.
4. Identify data migration and compatibility risks.

Expected outputs:

- `docs/requirements/<date>-aitodo-fusion-brief.md`
- `docs/decisions/<date>-aitodo-integration-boundary.md`

## Phase 6: First implementation milestone

Recommended milestone:

> Simplified Chinese-first personal Today dashboard on desktop, with existing task data, clean card UI, and no collaboration concepts.

Candidate acceptance criteria:

- Desktop shell has simplified navigation.
- Today/current tasks are visible in a clean card layout.
- Chinese copy is first-class.
- Existing task completion and basic scheduling still work.
- Modified TypeScript/SCSS files pass `npm run checkFile`.
- Targeted tests pass.

## Process reminders

- Do not start large code changes before the subtraction audit and first implementation plan.
- Treat data model, sync, Obsidian, AITodo, and native platform changes as Lane 3 work under `docs/SOP.md`.
- Keep changes small and reversible.
