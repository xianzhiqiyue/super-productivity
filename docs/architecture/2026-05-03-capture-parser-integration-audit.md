# Capture Parser Integration Audit

Status: draft  
Date: 2026-05-03  
SOP slice: Phase 0 Slice B  
Parent plan: `docs/plans/2026-05-03-phase-0-next-slices.md`  
Related ADR: `docs/decisions/2026-05-03-ticktick-personal-parity-adrs.md#adr-p0-3-introduce-a-capture-parser-facade-before-adding-new-capture-surfaces`

## 1. Goal

Map current quick-add and short-syntax behavior, then define where to introduce a reusable Capture Parser facade for TickTick-style personal quick capture.

Target future sources:

- Add task bar.
- Global desktop quick-add.
- Mobile widget quick-add.
- Voice capture.
- Browser/URL/email provider capture.

## 2. Evidence inspected

### Add task bar files

Directory: `src/app/features/tasks/add-task-bar/`

Important files:

- `add-task-bar.component.ts`: orchestrates input, parsing, add flow, repeat config creation, reminders, new tags.
- `add-task-bar-parser.service.ts`: calls `shortSyntax()` and mutates `AddTaskBarStateService`.
- `add-task-bar-state.service.ts`: stores input and parsed UI state via Angular signals.
- `add-task-bar.const.ts`: defines `AddTaskBarState` and Chrono suggestions.
- `add-task-bar-parser.service.spec.ts`: strong coverage for parser-state integration.
- `short-syntax-to-tags.ts`: tag helper.

Current add flow in `add-task-bar.component.ts`:

```text
input text
  -> AddTaskBarParserService.parseAndUpdateText()
  -> AddTaskBarStateService cleanText/date/time/tags/estimate/etc.
  -> addTask()
  -> TaskService.add(title, backlog, taskData, addToBottom)
  -> optionally TaskService.scheduleTask()
  -> optionally TaskRepeatCfgService.addTaskRepeatCfgToTask()
```

Important behavior:

- Add task derives final title from `state.cleanText || rawInput`.
- Date-only uses `taskData.dueDay = state.date`.
- Date + time uses local date construction and sets `dueWithTime` + `hasPlannedTime`.
- Repeat quick settings create repeat config after task creation.
- Timed repeat tasks skip a duplicate `scheduleTask` path to avoid double scheduling.

### Current parser service

File: `src/app/features/tasks/add-task-bar/add-task-bar-parser.service.ts`

Current service behavior:

- Calls `shortSyntax({ title, tagIds }, config, allTags, allProjects, undefined, 'replace')`.
- Converts parsed `dueWithTime` into UI `dueDate` and `dueTime`.
- Applies default date/time when no syntax is found.
- Preserves current user-selected values when no syntax is found.
- Updates state fields only when changed:
  - clean text,
  - auto-detected project,
  - tag ids,
  - new tag titles,
  - spent,
  - estimate,
  - date/time,
  - attachments.
- Has stale async parse protection via `_parseRunId`.

Limitation:

- The parser result is not exposed as a reusable domain draft.
- It mutates UI state directly, so mobile widgets, voice, browser capture, and provider capture cannot reuse it without depending on AddTaskBar UI state.

### Current short syntax parser

File: `src/app/features/tasks/short-syntax.ts`

Current capabilities:

- Project syntax with `+project`.
- Tag syntax with `#tag`.
- Due syntax with `@...` using `chrono-node` casual parser.
- Numeric `@hour` fallback, e.g. schedule today/tomorrow by hour.
- Time estimate / spent syntax with `t30m`, `1h`, `30m/1h`, etc.
- URL and markdown-link extraction into task attachments.
- Config flags:
  - `isEnableProject`,
  - `isEnableDue`,
  - `isEnableTag`,
  - `urlBehavior`.

Current return shape:

```ts
{
  taskChanges: Partial<Task>;
  newTagTitles: string[];
  remindAt: number | null;
  projectId: string | undefined;
  attachments: TaskAttachment[];
}
```

Important date behavior:

- `@` syntax is required for Chrono due parsing.
- If no hour is certain, parser returns `dueWithTime` plus `hasPlannedTime: false`; downstream converts to day-only scheduling.
- Parser uses `new Date()` default now unless provided.

Limitations for TickTick-style NLP:

- Natural language date parsing currently requires `@` prefix.
- Chinese NLP examples are not first-class.
- No priority parsing, e.g. `!高`, `!high`, `p1`.
- No reminder offset parsing, e.g. `提前30分钟提醒`.
- No duration/start/end distinction beyond estimate and due time.
- Repeat is handled by AddTaskBar UI state, not text parser.
- No confidence/ambiguity metadata.
- No source metadata for browser/voice/widget/email capture.

### Short syntax effects

File: `src/app/features/tasks/store/short-syntax.effects.ts`

Current behavior:

- Uses `LOCAL_ACTIONS`, not raw `Actions`, which is correct.
- Runs on `TaskSharedActions.addTask` and title-only `TaskSharedActions.updateTask` unless `isIgnoreShortSyntax`.
- Calls `shortSyntax()` after task creation/update.
- Emits atomic `TaskSharedActions.applyShortSyntax()` for task changes, project moves, scheduling.
- Creates new tags via a separate confirmation flow.

Important constraint:

- If AddTaskBar starts applying a new facade before task creation, it should avoid duplicate post-create parsing from `ShortSyntaxEffects` by passing `isIgnoreShortSyntax: true` where appropriate.
- Existing non-AddTaskBar task title edits still need post-update short syntax unless replaced deliberately.

### Atomic short syntax reducer/action

Files:

- `src/app/root-store/meta/task-shared.actions.ts`
- `src/app/root-store/meta/task-shared-meta-reducers/short-syntax-shared.reducer.ts`
- `src/app/root-store/meta/task-shared-meta-reducers/short-syntax-shared.reducer.spec.ts`

Current atomic action:

```ts
TaskSharedActions.applyShortSyntax({
  task,
  taskChanges,
  targetProjectId,
  schedulingInfo,
});
```

`schedulingInfo` supports:

- day,
- add-to-top,
- dueWithTime,
- remindAt,
- move-to-backlog.

This is a good existing boundary for keeping multi-entity updates atomic.

### Config

Files:

- `src/app/features/config/global-config.model.ts`
- `src/app/features/config/default-global-config.const.ts`
- `src/app/features/config/form-cfgs/short-syntax-form.const.ts`

`ShortSyntaxConfig` currently supports:

- `isEnableProject`,
- `isEnableDue`,
- `isEnableTag`,
- `urlBehavior`.

Need future config additions:

- enable NLP without marker prefix,
- locale/language mode,
- preview behavior,
- priority syntax,
- reminder syntax,
- repeat syntax.

## 3. Current test coverage

Strong existing tests:

- `src/app/features/tasks/short-syntax.spec.ts`
  - due syntax,
  - project/tag syntax,
  - time estimate/spent,
  - URL extraction,
  - edge cases and regression coverage.
- `src/app/features/tasks/add-task-bar/add-task-bar-parser.service.spec.ts`
  - UI state updates,
  - default date/time behavior,
  - URL attachment integration,
  - timezone-specific date handling.
- `src/app/root-store/meta/task-shared-meta-reducers/short-syntax-shared.reducer.spec.ts`
  - atomic applyShortSyntax behavior,
  - Today virtual tag consistency,
  - planner integration,
  - time spent calculations.
- `src/app/features/tasks/store/short-syntax.effects.tz.spec.ts`
  - timezone conversion behavior.

Coverage gaps for TickTick parity:

- Chinese date/time phrases.
- Natural language without `@` marker.
- Priority parsing.
- Reminder offset parsing.
- Repeat parsing from text.
- Ambiguity/confidence reporting.
- Cross-source capture command behavior.

## 4. Proposed API location

Recommended path:

```text
src/app/features/tasks/capture/
  capture.model.ts
  capture-parser.service.ts
  capture-parser.util.ts
  capture-parser.util.spec.ts
  capture-apply.util.ts
```

Why under `features/tasks/`:

- Capture initially produces task drafts and task actions.
- Existing `short-syntax.ts` lives under `features/tasks`.
- AddTaskBar and task service are task-domain concerns.

Alternative rejected for now:

- `features/capture/`: attractive long-term, but premature before non-task capture entities exist.
- `add-task-bar/`: too UI-specific for widgets/voice/browser.
- `core/`: too broad and would pull domain types into core.

## 5. Proposed facade model

### Source command

```ts
export type CaptureSource =
  | 'addTaskBar'
  | 'globalQuickAdd'
  | 'widget'
  | 'voice'
  | 'browser'
  | 'urlScheme'
  | 'emailProvider';

export interface CaptureCommand {
  rawText: string;
  source: CaptureSource;
  sourceMeta?: {
    url?: string;
    title?: string;
    selectedText?: string;
    files?: string[];
    receivedAt?: number;
  };
  defaults?: {
    projectId?: string;
    date?: string | null;
    time?: string | null;
    tagIds?: string[];
    addToBottom?: boolean;
    addToBacklog?: boolean;
  };
}
```

### Parse result

```ts
export type CaptureParseConfidence = 'exact' | 'inferred' | 'ambiguous' | 'unsupported';

export interface ParsedTaskDraft {
  title: string;
  projectId?: string | null;
  tagIds: string[];
  newTagTitles: string[];
  dueDay?: string | null;
  dueWithTime?: number | null;
  hasPlannedTime?: boolean;
  timeEstimate?: number | null;
  timeSpentOnDay?: TimeSpentOnDay | null;
  reminder?: {
    remindAt?: number | null;
    offsetMs?: number | null;
    optionId?: TaskReminderOptionId | null;
  } | null;
  repeat?: {
    quickSetting?: RepeatQuickSetting | null;
    startDate?: string;
    startTime?: string;
  } | null;
  priority?: number | null;
  attachments: TaskAttachment[];
  confidence: CaptureParseConfidence;
  ambiguities: CaptureParseAmbiguity[];
  consumedSyntax: CaptureConsumedSyntax[];
}
```

### Parser API

```ts
export interface ParseCaptureCommandParams {
  command: CaptureCommand;
  config: ShortSyntaxConfig;
  allProjects: Project[];
  allTags: Tag[];
  now: Date;
  mode?: 'combine' | 'replace';
}

export interface CaptureParser {
  parse(params: ParseCaptureCommandParams): Promise<ParsedTaskDraft>;
}
```

## 6. Proposed integration strategy

### Step 1: Wrap existing `shortSyntax()` without changing behavior

Add `capture-parser.util.ts` that:

- calls existing `shortSyntax()`,
- maps result into `ParsedTaskDraft`,
- carries existing defaults,
- does not parse new NLP yet.

Acceptance:

- Existing short-syntax behavior remains identical.
- Tests prove facade output for existing English marker syntax.

### Step 2: Refactor `AddTaskBarParserService` to use facade internally

- Keep `AddTaskBarStateService` unchanged.
- `AddTaskBarParserService` calls `CaptureParserService.parse()`.
- It maps `ParsedTaskDraft` to current state updates.
- Existing AddTaskBar parser specs should pass with minimal changes.

### Step 3: Add preview-ready metadata without showing preview yet

- Add `confidence`, `ambiguities`, `consumedSyntax`.
- Store last parse result in parser service or state if needed.
- No visible UI behavior change.

### Step 4: Add new NLP capabilities behind tests/config

Recommended order:

1. Priority syntax.
2. Chinese date/time with explicit markers or limited phrases.
3. Reminder offset syntax.
4. Repeat syntax.
5. Natural language without marker prefix.

### Step 5: Add preview UI

- Only after parser can produce meaningful ambiguity metadata.
- Preview should be optional/configurable.

### Step 6: Add non-AddTaskBar sources

- global quick add,
- widget,
- voice,
- browser capture,
- email provider.

All should produce `CaptureCommand` and reuse the parser.

## 7. Side-effect and sync constraints

- Add task creation must remain an explicit local user action.
- Effects must use `LOCAL_ACTIONS`.
- If pre-create parser applies all syntax, pass `isIgnoreShortSyntax: true` when dispatching/creating tasks to avoid duplicate parsing.
- Multi-entity changes such as project move/tag creation/scheduling should remain atomic via meta-reducer or equivalent compound action.
- New tag creation still needs confirmation or a clear user setting.

## 8. Implementation-ready first slice

Title: Add Capture Parser facade wrapping existing shortSyntax.

Scope:

- Add `src/app/features/tasks/capture/capture.model.ts`.
- Add `src/app/features/tasks/capture/capture-parser.util.ts`.
- Add `src/app/features/tasks/capture/capture-parser.util.spec.ts`.
- Do not change AddTaskBar behavior yet.

Acceptance criteria:

- Facade maps existing `@date`, `#tag`, `+project`, time estimate/spent, and URL attachment behavior to `ParsedTaskDraft`.
- Facade preserves defaults for project/date/time/tag ids.
- Tests cover no syntax, syntax found, unknown tag, existing tag, existing project, date-only, date-time, URL, estimate.
- No UI behavior changes.

Validation commands:

```bash
npm run test:file src/app/features/tasks/capture/capture-parser.util.spec.ts
npm run checkFile src/app/features/tasks/capture/capture.model.ts
npm run checkFile src/app/features/tasks/capture/capture-parser.util.ts
npm run checkFile src/app/features/tasks/capture/capture-parser.util.spec.ts
```

## 9. Open questions

1. Should the facade return `dueDay` directly for date-only parses, or keep current `dueWithTime + hasPlannedTime=false` compatibility internally?
2. Should priority be modeled as existing task priority number or a new enum?
3. Should repeat parsing produce `RepeatQuickSetting` only, or full `TaskRepeatCfg` draft?
4. Should new tag creation be allowed from widgets/voice without confirmation?
5. Should natural language without `@` be opt-in to avoid false positives in task titles?
