# Project Profile: Local-First Chinese Personal Todo

**Date:** 2026-04-27

## One-sentence positioning

A beautiful, simple, local-first, cross-platform personal todo and planning app for Chinese-speaking users, designed to work naturally with Obsidian and later merge with AITodo capabilities.

## Working product name

Current repository base: **Super Productivity**.

Working direction name: **AI Todo / Obsidian Todo** until a final brand is chosen.

## Product type

Cross-platform personal productivity app.

Target platforms:

- Ubuntu
- macOS
- Windows
- Android

Deferred platforms:

- iOS is not a priority unless the product direction later requires it.
- Web-only SaaS is not a priority.

## Target users

Primary user:

- Chinese-speaking individual user who wants a polished personal todo system.
- Uses desktop and Android across daily work/life.
- May already use Obsidian for notes, knowledge management, or daily journaling.
- Prefers local ownership and practical workflows over SaaS collaboration.

Secondary user:

- Power user who wants automation and AI-assisted task planning.
- Existing AITodo user who wants stronger desktop/mobile UI and offline-first task handling.

## Primary scenarios

1. Capture tasks quickly in Chinese on desktop or Android.
2. Plan today, upcoming days, and longer-term work with a clean visual UI.
3. Track task status, time, reminders, recurring tasks, and daily review.
4. Sync or interoperate with Obsidian vault content.
5. Later reuse AITodo capabilities for AI planning, task breakdown, notifications, REST/MCP integration, and Obsidian-native Markdown workflows.

## Product stage

Migration / product pivot.

The current repository is a mature upstream application. The new direction should first subtract and simplify, then add Obsidian/AITodo integration.

## Expected complexity

Full cross-module product work.

Reasons:

- Existing Angular/Electron/Capacitor app has many features.
- Target includes desktop and Android.
- Obsidian and AITodo integration affect data model, import/export, sync, and UX.
- Local-first data and privacy expectations are central.

## Data sensitivity and privacy posture

Tasks, notes, schedules, work logs, and Obsidian vault references are personal data.

Default posture:

- Local-first.
- No mandatory account.
- No telemetry by default.
- No mandatory cloud service.
- Integrations must be opt-in and explain what data they access.
- AI features must clearly separate local/offline behavior from network/API behavior.

## Non-goals

- Multi-user collaboration.
- Shared lists, team assignment, comments, permissions, or enterprise workspace features.
- SaaS-first cloud account system.
- Cloning TickTick feature-for-feature.
- Keeping all upstream Super Productivity features visible by default.

## UI direction

Desired feel based on the provided reference image:

- Clean, modern, soft, and card-based.
- Light theme first, with generous whitespace.
- Rounded cards and subtle shadows/borders.
- Calm low-saturation color palette.
- Simple left navigation on desktop.
- Dashboard-style overview for today, progress, schedule, and current tasks.
- Minimal visual noise; hide advanced controls until needed.
- Chinese typography and spacing should be first-class, not an afterthought.

## Initial product principles

1. **Subtract before adding:** simplify the existing app around personal todo, planning, reminders, and Obsidian integration.
2. **Chinese-first UX:** Chinese labels, examples, parsing, date phrases, and onboarding should feel native.
3. **Local-first data ownership:** Obsidian and local files are first-class storage/interoperability surfaces.
4. **Beautiful but practical:** UI should be polished, but not at the cost of speed and keyboard/mobile efficiency.
5. **Cross-platform consistency:** core workflows should work on Ubuntu, macOS, Windows, and Android.
6. **AITodo fusion by capability:** migrate useful AITodo features deliberately instead of dumping another product into the UI.

## Known unknowns

- Final product name and brand.
- Whether Obsidian is a sync target, storage backend, import/export bridge, or full bidirectional source of truth.
- Which Super Productivity features should be hidden, removed, or kept as advanced mode.
- AITodo's current API/data model and exact merge boundary.
- Whether AI features should be local-only, remote-provider-based, or both.
- Packaging/release strategy for each target platform.
