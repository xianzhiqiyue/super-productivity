# ADR Drafts: TickTick Personal Parity Foundations

Status: draft  
Date: 2026-05-03  
Related requirements: `docs/requirements/ticktick-parity-non-collab.md`  
Related architecture: `docs/architecture/ticktick-personal-parity-architecture.md`

These are draft ADRs for Phase 0. Move stable decisions into `ARCHITECTURE-DECISIONS.md` when implementation begins or when the team accepts them as active patterns.

---

## ADR-P0-1: Exclude collaboration and mandatory accounts from TickTick parity

**Status:** Accepted for this initiative.

**Decision:** TickTick parity means personal productivity parity only; shared lists, member invitations, assignees, team comments, real-time collaboration, and mandatory account/cloud services are out of scope.

**Rationale:**

- The project profile and SOP define a local-first Chinese personal todo product.
- Collaboration would require identity, permissions, shared sync semantics, conflict policy, notifications, and cloud/service operations.
- That would materially change product positioning and architecture.

**Implications:**

- Requirements must not depend on user accounts.
- Email/provider integrations must be plugin/provider-first and opt-in.
- Sync remains user-controlled and local-first.

**Rejected:** Full TickTick team/collaboration clone | conflicts with local-first personal scope and expands architecture beyond current product strategy.

---

## ADR-P0-2: Use a shared schedule projection layer

**Status:** Proposed.

**Decision:** Calendar, Today/Upcoming, Timeline, Widgets, Reminders, Habits, and Countdown should consume a shared schedule projection instead of duplicating date/time projection logic per feature.

**Rationale:**

- Current parity work adds multiple time-based views.
- Duplicated date logic risks drift across Calendar/Timeline/Reminder/Widget behavior.
- The repository already has strict logical-day and sync determinism rules.

**Implementation direction:**

- Add a projection service/selectors under the schedule/planner domain after code audit.
- Inputs: tasks, repeat configs, reminders, calendar events, habits, countdowns.
- Outputs: immutable projected items for date ranges.
- Mutations remain owned by source domains, not by projection items.

**Constraints:**

- Use `DateService` patterns for logical-day boundaries.
- Pure selector utilities must accept explicit offsets where required for sync replay determinism.
- Projection must not trigger side effects.

**Rejected:** Build Timeline/Calendar/Widgets independently | faster initially but creates inconsistent date behavior and migration risk.

---

## ADR-P0-3: Introduce a capture parser facade before adding new capture surfaces

**Status:** Proposed.

**Decision:** All quick-capture sources should feed into one parser facade that returns a structured task draft with confidence and ambiguity metadata.

**Rationale:**

- NLP quick add, widgets, voice, browser capture, URL scheme, and future email-to-task all need the same normalization.
- A shared parser enables deterministic tests and Chinese-first behavior.
- Preview/correction UI avoids silent wrong scheduling.

**Implementation direction:**

- Define `CaptureCommand` and `ParsedTaskDraft`.
- Integrate add-task-bar first.
- Add platform capture sources after parser behavior is tested.

**Constraints:**

- Chinese examples must be first-class.
- Parser must respect logical-day/time-zone behavior.
- Ambiguous parse results must be visible or explicitly accepted by user settings.

**Rejected:** Add platform-specific parsing in each capture source | increases inconsistency and makes tests harder.

---

## ADR-P0-4: Extend reminders using typed reminder variants

**Status:** Proposed.

**Decision:** Reminder parity should be modeled as typed reminder variants rather than ad-hoc boolean fields.

**Variants:**

- time/absolute reminder,
- relative reminder,
- deadline/end-time reminder,
- persistent/constant reminder policy,
- daily planning reminder,
- location reminder.

**Rationale:**

- TickTick parity requires reminders with different behavior and platform capabilities.
- Typed variants make platform support and fallback states explicit.
- They help prevent notification side effects during sync replay.

**Constraints:**

- Effects must use `LOCAL_ACTIONS`.
- Remote sync/import must update state without firing duplicate notifications.
- Location reminders require explicit permission UX and mobile-only fallback.

**Rejected:** Add more flat fields to tasks | makes reminders harder to migrate, sync, and reason about.

---

## ADR-P0-5: Use a habit facade before committing to a new habit store

**Status:** Proposed.

**Decision:** Build a habit domain facade over existing `simple-counter`/habit-page behavior first, then decide whether a dedicated habit store is required.

**Rationale:**

- The repo already has `simple-counter` and a habit page.
- Direct replacement risks migration bugs and compatibility breakage.
- A facade allows tests to define target semantics before storage migration.

**Implementation direction:**

- Add/select facade APIs for habit definition, logs, due calculation, stats.
- Back facade with current simple-counter data initially where feasible.
- Introduce dedicated store only if cadence/log/stats requirements cannot be cleanly represented.

**Rejected:** Immediate new `features/habit` rewrite | cleaner long-term but higher migration risk before behavior is specified.

---

## ADR-P0-6: Model countdown as first-class entity with optional task links

**Status:** Proposed.

**Decision:** Countdown should be a first-class personal entity, but task deadlines can link to countdowns to avoid duplicated intent.

**Rationale:**

- TickTick-style countdowns include birthdays, anniversaries, renewals, and personal milestones that are not always tasks.
- Independent icon/color/repeat/widget behavior is easier with a small bounded context.
- Optional `linkedTaskId` preserves task-derived countdown use cases.

**Implementation direction:**

- Add `features/countdown` only after schedule projection foundation exists.
- Store title, target date/time, repeat yearly, icon/color, optional linked task.
- Expose projected countdown items to Today/Calendar/Widgets.

**Rejected:** Task-derived countdown only | avoids a store but cannot represent non-actionable milestones cleanly.

---

## ADR-P0-7: Provider/plugin-first for network-dependent personal integrations

**Status:** Proposed.

**Decision:** Email reminders, email-to-task, Notion/Zapier/Slack/Alexa-like integrations, and similar network-dependent features should be provider/plugin-first and opt-in.

**Rationale:**

- Mandatory central infrastructure conflicts with local-first/no-account positioning.
- Provider/plugin boundaries let users bring their own SMTP/IMAP/API credentials.
- Security review can be scoped per provider.

**Constraints:**

- Secrets require secure storage policy.
- Providers must clearly declare data access.
- Core app should store resulting local tasks/notes and provider config, not become a generic cloud backend.

**Rejected:** Build central Super Productivity cloud service for email/integrations | out of scope and changes operating model.
