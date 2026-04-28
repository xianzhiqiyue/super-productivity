# Requirement Brief: Chinese Local-First Todo with Obsidian Integration

**Date:** 2026-04-27

## Problem statement

The current upstream app is powerful but broad. The desired product should become a simpler, better-looking, cross-platform personal todo app for Chinese-speaking users, with strong Obsidian interoperability and a future path to merge AITodo capabilities.

## Target outcome

A focused personal todo product that feels native for Chinese users, runs on Ubuntu/macOS/Windows/Android, keeps data local-first, and can treat Obsidian as a first-class knowledge/task workspace.

## Users

Primary:

- Chinese-speaking personal productivity user.
- Uses desktop and Android.
- Wants task capture, planning, reminders, recurring tasks, and daily review.
- Uses or is willing to use Obsidian for notes and knowledge management.

Secondary:

- Existing AITodo user who wants a polished cross-platform client.
- Power user who wants AI-assisted task breakdown and local Markdown workflows.

## Scope

### In scope

- Personal todo workflows.
- Chinese-first UX and copy.
- Clean simplified UI redesign direction.
- Ubuntu, macOS, Windows, Android support.
- Obsidian integration planning.
- AITodo integration planning.
- Select TickTick-like personal features excluding collaboration.
- Simplification of non-essential upstream features.

### Out of scope

- Multi-user collaboration.
- Shared workspaces/lists.
- Team assignment/comment workflows.
- SaaS-first account system.
- Enterprise permission model.

## Functional requirements

### FR1: Core personal todo

The app should support fast capture, Today, upcoming tasks, projects/lists, tags, subtasks, notes, reminders, recurring tasks, search, and completion history.

### FR2: Cross-platform packaging

The app should be usable on Ubuntu, macOS, Windows, and Android with consistent core workflows.

### FR3: Obsidian interoperability

The app should integrate with Obsidian through one or more of these modes, to be decided after design:

- Markdown import/export.
- Vault folder watch/sync.
- Daily note task extraction.
- Task backlinking to notes.
- Obsidian-native task files as a storage/interchange layer.

### FR4: AITodo fusion

AITodo capabilities should be evaluated and merged by feature area:

- AI task planning and decomposition.
- REST/MCP task management.
- Notifications.
- Workbench concepts.
- Obsidian-native Markdown integration.

### FR5: Chinese-first UX

The product should support Chinese labels, Chinese onboarding, Chinese examples, and Chinese date/task parsing where relevant.

### FR6: Simplified visual direction

The UI should move toward a modern, clean, card-based layout inspired by the provided reference image: soft spacing, rounded panels, calm colors, and low visual noise.

## Non-functional requirements

- Local-first by default.
- No telemetry by default.
- No mandatory cloud account.
- Offline capable for core todo workflows.
- Data export remains possible.
- Obsidian write operations must be safe and reviewable.
- AI/network integrations must be opt-in and transparent.

## Initial acceptance criteria

- Project positioning is documented.
- Delivery SOP is documented.
- Initial roadmap is documented.
- TickTick-derived personal feature gaps are captured, excluding collaboration.
- Obsidian/AITodo integration is explicitly represented as a product direction.
- Unknowns are visible rather than hidden.

## Open decisions

1. Should Obsidian be the source of truth, a sync target, or an import/export companion?
2. Which upstream Super Productivity features should be hidden by default?
3. Which AITodo features should merge first?
4. Should the product keep Super Productivity branding during the pivot?
5. What is the minimum Android experience: full app only, widget, share-sheet capture, notification actions, or all of these?
6. Should AI features require a local model, user-provided API key, or both?
