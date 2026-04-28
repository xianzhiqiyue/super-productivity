# Project SOP: Local-First Chinese Personal Todo

**Date:** 2026-04-27

This SOP governs the product pivot from upstream Super Productivity toward a Chinese-first, cross-platform, local-first personal todo app with Obsidian and AITodo integration.

## Source-of-truth docs

- Project profile: `docs/project-profile.md`
- Initial product brief: `docs/requirements/2026-04-27-personal-todo-obsidian-brief.md`
- TickTick gap todo list: `docs/plans/2026-04-27-ticktick-feature-gap-todo.md`
- Initialization roadmap: `docs/plans/2026-04-27-project-initialization-roadmap.md`
- Upstream development rules: `CLAUDE.md`
- Architecture decisions: `ARCHITECTURE-DECISIONS.md`

## Delivery lanes

### Lane 0: Documentation / discovery

Use for product positioning, audits, code mapping, UX references, and integration research.

Required output:

- Summary of findings.
- Decisions vs assumptions.
- Next recommended artifact or implementation slice.

### Lane 1: Small reversible change

Use for small UI copy, isolated docs, config, or one-component behavior changes.

Required gates:

- Clear acceptance criteria.
- `npm run checkFile <filepath>` for modified TypeScript/SCSS files.
- Targeted test if behavior changed.

### Lane 2: Product feature

Use for new personal todo features, Obsidian flows, Chinese NLP parsing, widgets, reminders, or UI redesign slices.

Required gates:

- Requirement brief or updated existing requirement.
- UI/UX note when user-facing.
- Test plan.
- Targeted implementation plan.
- Verification evidence.

### Lane 3: Platform / data / integration change

Use for storage model, sync, Obsidian bidirectional integration, AITodo merge, Android native widgets, Electron windows, AI provider behavior, or data migration.

Required gates:

- Requirement brief.
- Architecture/design note or ADR update.
- Security/privacy review.
- Migration/rollback note if data changes.
- Unit/integration tests.
- Manual verification steps for affected platforms.

## Definition of Ready

A task is ready for implementation when it has:

- User and scenario.
- Scope and non-goals.
- Acceptance criteria.
- Affected platforms.
- Data/privacy impact assessment.
- Test or verification plan.
- UI direction if visible to users.

For small reversible changes, a concise checklist in the plan is enough.

## Definition of Done

A task is done only when:

- Acceptance criteria are met or explicitly deferred.
- Relevant docs are updated.
- Tests/checks have been run and evidence is recorded.
- Known risks and follow-up tasks are documented.
- Modified TypeScript/SCSS files passed `npm run checkFile <filepath>`.

## Product rules

- Do not add multi-user collaboration unless the product positioning changes.
- Prefer hiding/removing complexity over adding another settings layer.
- Keep Chinese UX first-class: labels, examples, onboarding, parsing, date/time wording, and empty states.
- Preserve local-first behavior unless a feature explicitly requires opt-in network access.
- Obsidian integration must not corrupt vault content; write operations need dry-run or preview when practical.
- AITodo integration should be capability-driven: task model, AI planning, notifications, REST/MCP, and Obsidian Markdown are separate integration decisions.

## Engineering rules inherited from this repository

- Read `CLAUDE.md` before implementation work.
- Use NgRx actions/reducers/meta-reducers correctly; do not mutate state directly.
- Effects must use `inject(LOCAL_ACTIONS)` instead of `inject(Actions)`.
- UI strings use translation keys; add new keys to `src/assets/i18n/en.json` only unless there is an explicit localization task.
- Styling changes must follow `docs/styling-guide.md`.
- Date/logical-day logic must use `DateService` patterns.
- `TODAY_TAG` remains virtual and must never be added to `task.tagIds`.

## Review checklist for every feature

- Does this simplify the product for a personal Chinese todo user?
- Does it work on the required platforms or fail gracefully?
- Does it preserve local-first privacy expectations?
- Does it integrate with or avoid blocking future Obsidian/AITodo fusion?
- Is the UI consistent with the clean card-based direction?
- Is there a clear rollback or migration story if data changes?

## Documentation update rules

Update these docs when assumptions change:

- `docs/project-profile.md` for positioning, users, scope, platforms, product principles.
- `docs/requirements/` for product requirements and acceptance criteria.
- `docs/plans/` for implementation sequencing.
- `ARCHITECTURE-DECISIONS.md` for durable architecture rules.
- `docs/SOP.md` when delivery process changes.
