# Phase 1 Local Hardening Backlog

Date: 2026-05-03  
Initiative: TickTick personal parity, non-collaboration scope  
Purpose: identify the next implementation slices that can proceed locally while native device smoke and Android Java compile remain externally blocked.

## 1. Current state

Completed foundations and local hardening:

- Schedule projection foundation and opt-in adapter path.
- Capture parser facade.
- Quick-add preview projection, UI, submit gating, and ambiguity copy.
- Chinese exact due parser MVP, including date and time expressions.
- ReminderV2 projection and compatibility adapters.
- Native deadline reminder enablement with typed Android/iOS action routing.
- Native reminder smoke checklist and results template.
- Native reminder copy/action-label hardening.

External/environment gates:

- Android/iOS native smoke execution requires devices/runtime.
- Android Kotlin compile requires `JAVA_HOME` and a Java binary.
- Browser/Karma test execution requires Chrome or `CHROME_BIN`.

## 2. Next local-ready slices

| Rank | Slice                                            | Requirement IDs | Why next                                                                                                              | Scope                                      | Validation                                                          |
| ---- | ------------------------------------------------ | --------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| 1    | Chinese parser policy for bare time expressions  | R1 / F02        | Current parser supports `@明天 5点`, but policy for bare `5点` / 午前午后 inference is still undecided.               | Decision + pure parser tests, no UI risk.  | `checkFile` on parser docs/specs; targeted bundle test if possible. |
| 2    | Calendar parity design using schedule projection | R4 / F22 / F26  | Schedule projection foundation exists; next step is deciding concrete calendar UX/data contract before broad UI work. | Design doc + adapter acceptance cases.     | Docs consistency + existing projection checks.                      |
| 3    | Matrix MVP requirements/design                   | R5 / F31        | High-value TickTick parity, can be specified without native/device blockers.                                          | Requirements + quadrant rule decision.     | Docs consistency.                                                   |
| 4    | Habit facade design                              | R7 / F35        | Phase 0 ADR identified facade-first path; implementation needs clear compatibility contract with simple counters.     | Design + migration/non-migration decision. | Docs consistency.                                                   |
| 5    | Countdown entity design                          | R8 / F37        | Independent bounded context; should reuse schedule/reminder projection decisions.                                     | ADR/design + data/export impact.           | Docs consistency.                                                   |

## 3. Recommended immediate next slice

Proceed with **Chinese parser policy for bare time expressions**.

Reasoning:

- It directly advances P0 quick capture parity.
- It is local, reversible, and mostly pure-code/doc work.
- It closes an explicit open item from the Chinese due time MVP checkpoint.
- It improves deterministic Chinese-first UX without waiting for Chrome/device/Java.

Proposed acceptance:

1. Document whether bare `5点` means 05:00, 17:00, or ambiguous.
2. Preserve deterministic behavior; do not silently infer afternoon without a user preference.
3. If ambiguous, expose ambiguity through the capture parser rather than changing due time silently.
4. Add representative examples for:
   - `@明天 5点`;
   - `@明天 上午5点`;
   - `@明天 下午5点`;
   - bare/no-date `@5点` if currently supported or intentionally unsupported.

## 4. Deferred until environment is available

- Execute `docs/tests/2026-05-03-native-reminder-smoke-checklist.md` and record results in `docs/tests/results/2026-05-03-native-reminder-smoke-results-template.md`.
- Run `cd android && ./gradlew :app:compileDebugKotlin` in a Java-enabled environment.
- Run full targeted Karma specs once Chrome/`CHROME_BIN` is available.

## 5. UI interaction track added

A TickTick-like UI interaction design has been added at `docs/design/ticktick-like-ui-interaction-design.md`. If the active priority is UI parity, use that design as the next source of truth. Recommended first implementation slice: task row click/selection contract.
