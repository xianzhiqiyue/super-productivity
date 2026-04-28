# Subtraction Audit

**Date:** 2026-04-27

## Goal

Reduce the upstream Super Productivity surface into a Chinese-first, local-first, cross-platform personal todo product that can integrate with Obsidian and AITodo.

## Cleanup plan

Pass 1 deletes the safest high-signal upstream surface: non-Chinese localization assets and visible language choices. The translation runtime is kept for now because templates and services are deeply wired to translation keys; removing it is a separate large refactor.

Later passes should remove or hide product capabilities one domain at a time, with tests and build checks after each pass.

## Pass 1 completed: non-Chinese localization surface

Deleted:

- All `src/assets/i18n/*.json` files except `zh.json`.

Simplified:

- App-supported language is now Simplified Chinese only.
- Default language is now `zh`.
- Default date-time locale is now `zh-cn`.
- Settings language picker only exposes Simplified Chinese.
- Settings date-time locale picker only exposes auto and Simplified Chinese.
- Legacy `zh_tw` / `zh-tw` backup migration normalizes to `zh`.
- Plugin language compatibility no longer treats English-only plugins as matching the app language.

Kept temporarily:

- `@ngx-translate/*` runtime dependencies because the Angular templates use translation pipes throughout the app.
- `T` translation key constants because they are the current type-safe key layer.
- `DateTimeLocales` legacy string constants because existing tests and date-format utilities still reference them.

## Pass 2 completed: custom theme pack

Deleted:

- `src/assets/themes/` custom theme CSS pack.

Simplified:

- `AVAILABLE_CUSTOM_THEMES` now exposes only the built-in default theme.
- This keeps the UI direction opinionated and avoids maintaining upstream theme variants while the new clean card-based visual system is designed.

Kept temporarily:

- Core light/dark theme infrastructure, because it is part of the app shell and accessibility baseline.

## Pass 3 completed: extra completion sounds

Deleted:

- `src/assets/snd/done1.mp3` through `done7.mp3`.
- `src/assets/snd/copper-bell-ding.mp3`.

Simplified:

- Sound settings now expose only no sound and the default small ding.
- Focus-mode internal sounds (`positive.mp3`, `tick.mp3`) remain because they are referenced directly by focus-mode effects.

## Risk mitigation completed: legacy config fallbacks

Handled risks from the first deletion passes:

- Deleted legacy custom theme IDs now unload any stale custom stylesheet and fall back to the built-in default theme.
- Deleted legacy completion sound IDs now fall back to the remaining default `ding-small-bell.mp3` instead of trying to fetch missing files.
- Explicit `null` sound settings still mean "no sound".
- Break-reminder and tracking-reminder sounds are normalized before playback, so deleted legacy sound IDs become no-ops.
- Sound settings patch old deleted values to `null` in the form so the UI does not show invalid selections.

State-load normalization added:

- Imported/synced/dehydrated config now normalizes deleted custom theme IDs to `default` as it enters NgRx state.
- Deleted completion sound IDs now normalize to `ding-small-bell.mp3` as state loads.
- Deleted break/tracking reminder sound IDs now normalize to `null` as state loads.
- Old non-Chinese language and date-time locale selections now normalize to the Chinese-first defaults on load.
- Explicit `null` sound settings are still preserved as "no sound".

Remaining intentional risk:

- Normalized values are in application state after load. They are not written back to an external backup file until the next normal app persistence/export cycle.

## Risk mitigation completed: upstream issue/donation surfaces hidden

Handled risks before deleting issue-provider code:

- Issue panel is disabled by default for new installs.
- Donation page is disabled by default for new installs.
- App feature settings no longer expose toggles for issue panel or donation page.
- Imported/synced/dehydrated config that has these flags enabled is normalized back to `false` as it enters NgRx state.

Rationale:

- The new product direction is a Chinese-first personal todo app, not an upstream developer issue-tracker dashboard or sponsor/donation surface.
- Code and legacy data are kept temporarily so task data, old backups, and future Obsidian/AITodo integration decisions are not broken by a broad deletion pass.

## Pass 4 completed: donation page removal

Deleted:

- `src/app/pages/donate-page/`.

Simplified:

- Removed `/donate` route from `src/app/app.routes.ts`.
- Removed donate page export from `src/app/routes/pages.routes.ts`.
- Removed donation nav construction from `MagicNavConfigService`.
- Onboarding presets no longer enable the donation feature flag.

Rationale:

- The new product is a personal Chinese local-first fork, not the upstream sponsorship surface.
- Keeping the feature flag only as a compatibility field is less risky than removing it from the stored config model immediately.

## Risk mitigation completed: issue-provider background effects disabled

Handled risks before deleting issue-provider code:

- Issue-provider NgRx store is still registered for legacy task/backup data compatibility.
- Issue polling effects are no longer registered.
- Issue two-way sync effects are no longer registered.
- Built-in issue provider side-effect handlers are no longer registered for GitLab, Jira, OpenProject, Redmine, or Nextcloud Deck.

Rationale:

- The UI surface is already hidden, but old provider configuration could still have caused background polling or sync side effects.
- Keeping only the store preserves read/load compatibility while removing the highest-risk network/sync behavior.

## Next deletion candidates

### Candidate A: Upstream issue-provider integrations

Now hidden by default and normalized off on load. Still likely removable for the new personal Obsidian/AITodo direction:

- Jira / GitHub / GitLab / Gitea / OpenProject / Redmine / Azure DevOps / ClickUp issue-provider UI.
- `src/app/features/issue/`
- `src/app/features/issue-panel/`
- issue-provider plugin examples under `packages/plugin-dev/`.
- related provider icons under `src/assets/icons/`.

Risk:

- Task model and imported issue metadata may be intertwined with existing task UI.
- Some users may have legacy issue data in backups.

Recommended approach:

1. Hide issue-provider navigation/config first.
2. Preserve read-only display or migration for legacy issue metadata.
3. Delete provider-specific code after verifying task detail and sync still build.

### Candidate B: Community/plugin marketplace surface

Potentially too broad for the simplified product unless needed for AITodo/Obsidian extensibility:

- plugin marketplace UI
- demo plugins
- API test plugin
- issue-provider plugin examples

Risk:

- Plugin architecture may be useful for Obsidian/AITodo integration.

Recommended approach:

- Keep core plugin runtime for now.
- Delete demo/dev plugins not needed for Obsidian/AITodo.

### Candidate C: Decorative backgrounds

Potentially removable for a clean opinionated UI:

- decorative backgrounds under `src/assets/bg/`

Risk:

- Low technical risk, but config may reference selected background image IDs.

Recommended approach:

- Remove after the new default dashboard background treatment is defined.

### Candidate D: Promotion, store, and upstream docs noise

Potentially removable after product rename/pivot:

- app store promotion assets
- upstream wiki/docs unrelated to the new fork
- legacy marketplace/package publishing docs

Risk:

- Low runtime risk, but documentation cleanup should not remove useful architecture notes.

Recommended approach:

- Keep architecture/sync/docs until code simplification stabilizes.
- Delete marketing/publishing docs after branding decision.

## Deferred destructive decisions

Not deleted in this pass:

- Translation runtime.
- Issue integrations.
- Plugin runtime.
- Sync providers.
- Themes.
- Docs.

Reason: these require domain-specific behavior locks and staged removal to avoid breaking app startup, task data, backup migration, or future Obsidian/AITodo integration.

## Risk mitigation completed: issue-panel UI entry points disconnected

Handled risks in this pass:

- Removed `IssuePanelComponent` imports from the bottom panel and right panel containers.
- Removed `<issue-panel>` rendering branches from bottom/right panel templates.
- Removed issue-panel button entry points from desktop header, mobile side-panel menu, and mobile bottom-nav panel menu.
- Removed the issue-panel keyboard shortcut from default config and keyboard settings form.
- Removed `toggleIssuePanel` from the plugin action allowlist so plugins cannot reopen the hidden issue panel.
- Removed obsolete issue-panel layout toggle state/action from the layout reducer and service.
- Updated onboarding presets so no preset can re-enable `isIssuesPanelEnabled`.

Rationale:

- The new product direction does not include developer issue-provider side panels.
- This pass keeps the deeper `src/app/features/issue/` and `src/app/features/issue-panel/` code for now, but removes all ordinary UI, shortcut, onboarding, and plugin paths that could activate it.
- Keeping legacy issue model/config compatibility remains safer until task import/export and backup migration are reviewed.

Verification:

- `npm run checkFile` passed for each touched TypeScript file in this pass.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Repo search shows no remaining app-level imports or rendered `<issue-panel>` outside the orphaned `src/app/features/issue-panel/` feature folder itself.

Remaining risk:

- `src/app/features/issue/` and `src/app/features/issue-panel/` are now mostly orphaned but still present.
- `KeyboardConfig.toggleIssuePanel` remains as an optional legacy config field for old saved configs; remove it only after config migration/backward-compatibility cleanup.
- Translation constants for issue-panel labels remain generated from existing translation keys; remove them during a broader translation-key pruning pass.

## Pass 5 completed: issue-panel component deletion

Deleted:

- `src/app/features/issue-panel/`.

Simplified:

- Removed the obsolete `toggleIssuePanel` layout action/reducer path.
- Removed the obsolete issue-panel visibility state from `LayoutState`.
- Removed right-panel close calls that only existed to hide the issue panel.
- Removed `KeyboardConfig.toggleIssuePanel` after removing all shortcut/config UI references.

Rationale:

- After the previous pass removed every normal UI/plugin/shortcut/onboarding activation path, the issue panel component tree became dead presentation code.
- This is still intentionally narrower than deleting all issue-provider data code; task metadata and backup compatibility remain protected.

Verification:

- Search found no remaining `IssuePanelComponent`, `<issue-panel>`, `toggleIssuePanel`, `hideIssuePanel`, or `isShowIssuePanel` references under `src/app`.
- `npm run checkFile src/app/features/config/keyboard-config.model.ts` passed.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Provider-specific data/services under `src/app/features/issue/` still exist and should be handled in a separate pass with task/backup migration checks.
- Translation keys for removed issue panel labels likely remain in `src/assets/i18n/zh.json`; prune them together with a broader translation-key audit.

## Pass 6 completed: active issue-provider task creation/search disabled

Simplified:

- `AddTaskBarIssueSearchService` no longer calls `IssueService.searchAllEnabledIssueProviders$`.
- Add-task search mode now only searches local backlog, archived tasks, and tasks from other local contexts.
- Removed the code path that created a task from a remote issue suggestion.
- Removed the dead `TaskListComponent._addFromIssuePanel()` drop handler after deleting the issue panel.
- Removed the now-unneeded `IssueService` test provider from `task-list.component.spec.ts`.

Rationale:

- The personal Chinese-first fork should not make third-party issue tracker queries while adding tasks.
- This reduces network, credential, and provider-coupling risk without deleting legacy task issue fields yet.
- Local task revival/search behavior remains intact.

Verification:

- `npm run checkFile` passed for:
  - `src/app/features/tasks/add-task-bar/add-task-bar-issue-search.service.ts`
  - `src/app/features/tasks/task-list/task-list.component.ts`
  - `src/app/features/tasks/task-list/task-list.component.spec.ts`
- Search found no remaining `IssueService`, `searchAllEnabledIssueProviders`, `addTaskFromIssue`, `SearchResultItem`, or `_addFromIssuePanel` references in the add-task/task-list paths.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- The service name still contains `IssueSearch` although it now performs local existing-task search; rename later in a separate low-risk naming pass to avoid mixing behavior and naming changes.
- Task detail and focus-mode can still render legacy issue metadata/icons. Keep this until legacy task data handling is explicitly migrated or stripped.

## Pass 7 completed: offline banner no longer depends on issue providers

Simplified:

- `StartupService` no longer selects enabled issue providers when deciding whether the app needs internet.
- Offline banner now follows actual cloud sync configuration only.

Rationale:

- Issue-provider functionality is no longer part of the product direction.
- Legacy issue-provider config should not produce online/offline UX noise for a local-first personal todo app.

Verification:

- `npm run checkFile src/app/core/startup/startup.service.ts` passed.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Calendar integration still depends on issue-provider-shaped calendar providers. Treat calendar cleanup separately so useful personal calendar/reminder behavior is not accidentally removed.

## Pass 8 completed: local search naming cleanup

Simplified:

- Renamed `AddTaskBarIssueSearchService` to `AddTaskBarLocalSearchService`.
- Renamed the service file from `add-task-bar-issue-search.service.ts` to `add-task-bar-local-search.service.ts`.
- Renamed public methods from issue-oriented names to local-task-oriented names:
  - `getFilteredIssueSuggestions$` -> `getFilteredLocalTaskSuggestions$`
  - `addTaskFromExistingTaskOrIssue` -> `addTaskFromExistingLocalTask`
- Updated add-task-bar unit specs and mention specs to use the new service name.

Rationale:

- The service no longer searches external issue providers after Pass 6.
- Keeping an issue-oriented name would invite future regressions or accidental reintroduction of issue-provider behavior.

Verification:

- `npm run checkFile` passed for:
  - `src/app/features/tasks/add-task-bar/add-task-bar-local-search.service.ts`
  - `src/app/features/tasks/add-task-bar/add-task-bar.component.ts`
  - `src/app/features/tasks/add-task-bar/add-task-bar.component.spec.ts`
  - `src/app/features/tasks/add-task-bar/add-task-bar-mentions.spec.ts`
- Search found no remaining `AddTaskBarIssueSearchService`, `add-task-bar-issue-search.service`, `getFilteredIssueSuggestions`, or `addTaskFromExistingTaskOrIssue` references in `src/app/features/tasks/add-task-bar`.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Some UI copy still says the search mode can search task/issue sources; prune copy in the translation-key cleanup pass.

## Pass 9 completed: add-task local search model de-issued

Simplified:

- Removed issue-provider fields from `AddTaskSuggestion`:
  - `issueType`
  - `issueData`
  - `issueProviderId`
  - `taskIssueId`
- Removed issue icon rendering from add-task autocomplete suggestions.
- Removed the unreachable issue-suggestion selection branch from `AddTaskBarComponent`.
- Removed `IssueIconPipe` from the add-task-bar component imports.
- Simplified `AddTaskBarLocalSearchService` so it returns only local task suggestions.

Rationale:

- After external issue-provider search was disabled, retaining issue-shaped suggestion fields was misleading and kept old provider concepts inside the add-task flow.
- The add-task flow is now aligned with the target product: local-first personal todo search/reuse.

Verification:

- `npm run checkFile` passed for add-task model/service/component/spec files.
- Search found no remaining `issueData`, `issueType`, `issueProviderId`, `taskIssueId`, `issueIcon`, or `activatedIssueTask` references under `src/app/features/tasks/add-task-bar`.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Other task surfaces still render legacy issue metadata in task detail, focus mode, archived task dialog, search page, and tag list. Handle these in staged passes because some may overlap with calendar (`ICAL`) behavior.

## Pass 10 completed: non-calendar issue links removed from task surfaces

Simplified:

- Focus mode no longer injects `IssueService`, resolves issue URLs, or renders an issue-provider browser link.
- Task context menu no longer renders `Open Issue` / `Update Issue Data` actions for non-calendar issue tasks.
- Archived task dialog no longer resolves or displays issue-provider links and always uses the archive icon in the dialog title.
- Removed related stale issue-link tests/providers from focus-mode and task-context-menu specs.

Rationale:

- External issue-provider actions are out of scope for the local-first personal todo direction.
- This removes active provider link resolution and refresh actions from high-traffic task UI while preserving deeper legacy issue fields for data compatibility.
- Calendar/`ICAL` cleanup remains separate because it can overlap with useful personal calendar behavior.

Verification:

- `npm run checkFile` passed for touched TS/spec files.
- Search found no remaining `IssueService`, `issueLink`, `refreshIssueTask`, `OPEN_ISSUE`, `UPDATE_ISSUE`, `issueUrl`, or `issueIcon` references under:
  - `src/app/features/focus-mode/focus-mode-main`
  - `src/app/features/tasks/task-context-menu`
  - `src/app/features/tasks/dialog-view-archived-task`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Task detail panel still fetches and renders legacy non-calendar issue content. This is the next high-impact removal target, but it touches attachments and Jira-specific handling, so it should be its own pass.

## Pass 11 completed: task detail issue-provider content removed

Simplified:

- `TaskDetailPanelComponent` no longer injects `IssueService`.
- Removed remote issue data loading from task detail.
- Removed issue-provider detail panel rendering (`issue-header`, `issue-content`, loading bar).
- Removed remote issue attachment mapping; task detail attachments now show local task attachments only.
- Removed Jira-specific Electron image-header setup from task detail.
- Removed issue-provider icon rendering for parent task rows in task detail.

Rationale:

- Task detail is a core personal todo surface and should not fetch or render third-party issue-provider content.
- Keeping local attachments preserves personal task behavior while eliminating provider network/data coupling.
- Legacy `issueId`/`issueType` fields remain in the task model for backup/data compatibility until a dedicated migration pass.

Verification:

- `npm run checkFile src/app/features/tasks/task-detail-panel/task-detail-panel.component.ts` passed.
- Search found no remaining `IssueService`, `IssueData`, `IssueProviderJira`, `selectIssueProviderById`, `IssueHeaderComponent`, `IssueContentComponent`, `IssueIconPipe`, `issueData`, `issueAttachments`, `JIRA_TYPE`, `ICAL_TYPE`, `issueIcon`, `issue-content`, or `issue-header` references in task-detail-panel component/template.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed. Initial dev bundle dropped to ~11.62 MB.

Remaining risk:

- Issue provider model/store and provider-specific source files still exist for legacy data and calendar-adjacent behavior.
- Next safe target: remove issue icons/labels from list/search/tag surfaces while preserving plain task display.

## Pass 12 completed: issue icons removed from ordinary task list/search surfaces

Simplified:

- `SelectTaskComponent` no longer imports `IssueIconPipe` or renders issue-provider icons in task suggestions.
- `TagListComponent` no longer creates issue-provider indicator chips and no longer depends on `PluginIssueProviderRegistryService` or built-in issue-provider icon maps.
- Search page no longer imports `IssueIconPipe`, carries `issueType` in `SearchItem`, or renders issue-provider icons in results.
- Task list/detail toggle affordances no longer use `issueId` as a reason to show tags/detail buttons.
- Specs were updated to remove now-unused issue-provider registry/search item fields.

Rationale:

- Ordinary personal todo surfaces should not visually prioritize legacy issue-provider metadata.
- This keeps old fields in stored tasks but removes provider UI noise from selecting, searching, and scanning tasks.

Verification:

- `npm run checkFile` passed for touched TS/spec files.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Search found no remaining issue icon/provider registry references in the targeted task/select/tag/search/archive surfaces.

Remaining risk:

- `issue.model`, provider stores, plugin issue-provider bridge, calendar integration, and task selectors still use issue-shaped data for compatibility and calendar-adjacent behavior.
- Next safe target: audit plugin issue-provider registration/bridge so plugins cannot reintroduce external issue providers while preserving generic plugin runtime.

## Pass 13 completed: plugin issue-provider reintroduction guard

Simplified:

- Removed bundled discovery paths for migrated external issue provider plugins:
  - `github-issue-provider`
  - `clickup-issue-provider`
- Removed the auto-enable migration path that re-enabled bundled issue-provider plugins from legacy issue-provider store data.
- Deleted the dev plugin packages for GitHub Issues and ClickUp issue providers.
- Removed the GitHub/ClickUp provider entries from `packages/plugin-dev/scripts/build-all.js` so plugin builds do not expect those directories.
- Hardened `PluginBridgeService.registerIssueProvider()` so non-agenda issue-provider registrations are ignored in this fork.
- Calendar agenda providers are still allowed through the bridge because calendar behavior remains a separate personal-productivity decision.

Rationale:

- Previous passes removed issue-provider UI and active task integration, but plugins could still reintroduce external issue providers.
- This keeps generic plugin runtime intact while blocking the external issue-provider path that does not fit the personal local-first product direction.

Verification:

- `npm run checkFile` passed for:
  - `src/app/plugins/plugin.service.ts`
  - `src/app/plugins/plugin-bridge.service.ts`
  - `packages/plugin-dev/scripts/build-all.js`
- Search confirms no remaining `github-issue-provider` / `clickup-issue-provider` references under `src/app/plugins`, `packages/plugin-dev`, or `src/assets`.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Calendar providers still use the issue-provider-shaped internal abstraction. This is intentionally deferred to avoid breaking potentially useful personal calendar workflows.
- `src/app/plugins/issue-provider/` and `src/app/features/issue/` still contain compatibility code used by calendar and legacy data paths.

## Pass 14 completed: project dialog issue-config dead fields removed

Simplified:

- Removed unused Jira/GitLab/Gitea/Redmine/OpenProject/CalDAV config imports and fields from the project create/edit dialog.
- Kept `Project.issueIntegrationCfgs` and `ProjectCfgFormKey` issue-provider compatibility types because provider config constants still depend on them during build.

Rationale:

- Project creation/editing no longer exposes issue-provider configuration, so provider-specific dialog fields were dead code.
- Attempting to narrow `ProjectCfgFormKey` broke provider config constant typing; that type is retained until a broader provider-config deletion pass.

Verification:

- `npm run checkFile` passed for:
  - `src/app/features/project/dialogs/create-project/dialog-create-project.component.ts`
  - `src/app/features/project/project.model.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Provider config constants still compile and keep `ProjectCfgFormKey` tied to `IssueProviderKey`.
- Next safe target: delete or quarantine non-calendar provider config constants once all imports are mapped.

## Pass 15 completed: plugin bridge decoupled from provider config barrel

Simplified:

- `PluginBridgeService` no longer imports `ISSUE_PROVIDER_TYPES` from `issue.const`.
- Added a local built-in provider key set for the remaining registration guard.

Rationale:

- Importing `issue.const` from the plugin bridge drags in the provider config barrel and its non-calendar provider config constants.
- The bridge only needs a collision guard for built-in keys; a local constant avoids coupling generic plugin runtime to the issue-provider config registry.

Verification:

- `npm run checkFile src/app/plugins/plugin-bridge.service.ts` passed.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- `issue.const` still imports non-calendar provider configs for the legacy issue-provider edit dialog and provider compatibility code.
- Next target remains deleting/quarantining the non-calendar edit dialog/config registry once all remaining runtime imports are mapped.

## Pass 16 completed: orphan issue-provider edit dialog and config registry removed

Simplified:

- Deleted the orphaned built-in issue-provider edit dialog directory:
  - `src/app/features/issue/dialog-edit-issue-provider/`
- Removed unused issue-provider config registry exports from `src/app/features/issue/issue.const.ts`:
  - `ISSUE_PROVIDER_TYPES`
  - `DEFAULT_ISSUE_PROVIDER_CFGS`
  - `ISSUE_PROVIDER_FORM_CFGS_MAP`
  - `ISSUE_PROVIDER_DEFAULT_COMMON_CFG`
- Removed the now-unused non-calendar provider config imports from `issue.const.ts`.

Rationale:

- The previous UI passes removed all external issue-provider entry points; this dialog only referenced itself for duplicate-open behavior and no longer had an external opener.
- Keeping the dialog preserved a large registry of Jira/GitLab/OpenProject/Gitea/Redmine/Trello/Linear/Azure/Nextcloud provider config constants, increasing the risk that external issue-provider setup would reappear.
- Calendar/CalDAV compatibility constants remain where still used by calendar-related paths; this pass only removed the dead central setup registry.

Verification:

- Search confirmed no remaining runtime references to:
  - `DialogEditIssueProviderComponent`
  - `dialog-edit-issue-provider`
  - `DEFAULT_ISSUE_PROVIDER_CFGS`
  - `ISSUE_PROVIDER_FORM_CFGS_MAP`
  - `ISSUE_PROVIDER_DEFAULT_COMMON_CFG`
  - `ISSUE_PROVIDER_TYPES`
- `npm run checkFile src/app/features/issue/issue.const.ts` passed.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- External issue-provider services and models still exist for legacy data compatibility and some provider-shaped internals.
- Stale developer documentation may still describe adding new issue integrations and should be removed or rewritten for the personal/local-first fork.

## Pass 17 completed: stale issue-integration documentation removed

Simplified:

- Deleted stale developer/user docs that described adding or comparing external issue providers:
  - `docs/add-new-integration.md`
  - `docs/wiki/2.17-Add-a-New-Issue-Integration.md`
  - `docs/wiki/3.07-Issue-Integration-Comparison.md`
- Rewrote integration docs around the new personal/local-first boundary:
  - `docs/wiki/2.07-Manage-Task-Integrations.md`
  - `docs/wiki/4.24-Integrations.md`
- Removed broken references to deleted issue-provider docs from wiki index/sidebar and related pages.
- Removed the stale Issue Panel keyboard shortcut documentation.

Rationale:

- After removing the issue panel, edit dialog, provider config registry, and plugin reintroduction paths, the old docs became misleading instructions for restoring a removed product direction.
- The fork should document retained integration boundaries: sync, calendar-like personal inputs, and future Obsidian/AITodo fusion.

Verification:

- Grep confirms no stale docs references to deleted issue-provider guide/comparison pages or issue-panel setup phrases outside this subtraction audit history.
- No runtime code changed in this pass; previous `npm run lint` and `npm run buildFrontend:dev` remain valid for the code state.

Remaining risk:

- Some legacy issue-provider runtime code remains for compatibility and calendar-shaped internals.
- A later pass should map which provider service files are truly unreachable after the UI/config registry removals, then delete them provider by provider.

## Pass 18 completed: issue service narrowed to calendar-compatible providers

Simplified:

- `IssueService` no longer injects or registers non-calendar built-in provider services:
  - Jira
  - GitLab
  - Gitea
  - Redmine
  - OpenProject
  - Trello
  - Linear
  - Azure DevOps
  - Nextcloud Deck
- The built-in service map now keeps only:
  - `CALDAV`
  - `ICAL`
- Plugin adapter/registry support remains because the bridge already blocks non-agenda issue-provider registrations in this fork.

Rationale:

- After removing the issue-provider UI, config registry, polling effects, and task entry points, `IssueService` was still eagerly coupling the app to every external issue-provider service.
- Narrowing the service map makes external work-system providers inert for new runtime flows while preserving the calendar-like paths needed by personal planning.

Verification:

- `npm run checkFile src/app/features/issue/issue.service.ts` passed.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle changed from the previous verified build's ~11.61 MB to ~11.40 MB after removing these service injections.

Remaining risk:

- Non-calendar provider files still exist and may be reachable through provider-specific effects/components if lazy imports remain elsewhere.
- Next safe target: map provider-specific effects/components and delete any no-longer-imported non-calendar provider UI/runtime slices one provider family at a time.

## Pass 19 completed: issue content registry reduced to calendar-compatible content

Simplified:

- `ISSUE_CONTENT_CONFIGS` no longer imports issue-content configs for removed external work-system providers.
- `isIssueDone()` no longer imports Linear-specific helpers; it now uses a generic state/status fallback for legacy/plugin data and keeps CalDAV as not-done-by-search-result.

Rationale:

- The task detail issue UI had already been disconnected, but the issue content registry still pulled in Jira/GitLab/Gitea/Redmine/OpenProject/Trello/Linear/Azure/Nextcloud Deck content definitions.
- This removed another compile-time path that kept external provider code reachable.

Verification:

- `npm run checkFile` passed for:
  - `src/app/features/issue/issue-content/issue-content-configs.const.ts`
  - `src/app/features/issue/mapping-helper/is-issue-done.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- External provider directories still existed after this pass and were addressed in the next pass.

## Pass 20 completed: non-calendar built-in provider directories removed

Simplified:

- Deleted built-in external work-system provider directories:
  - `src/app/features/issue/providers/jira/`
  - `src/app/features/issue/providers/gitlab/`
  - `src/app/features/issue/providers/gitea/`
  - `src/app/features/issue/providers/redmine/`
  - `src/app/features/issue/providers/open-project/`
  - `src/app/features/issue/providers/trello/`
  - `src/app/features/issue/providers/linear/`
  - `src/app/features/issue/providers/azure-devops/`
  - `src/app/features/issue/providers/nextcloud-deck/`
- Deleted orphan issue runtime UI that only existed for removed external issue providers:
  - `src/app/features/issue/issue-content/` runtime components, leaving only the minimal shared model required by CalDAV content config.
  - `src/app/features/issue/shared/dialog-track-time/`
- Reworked `src/app/features/issue/issue.model.ts` so non-calendar provider keys remain only as legacy/plugin-compatible data shapes instead of importing deleted provider-specific models.
- Added null guards in `IssueService._addSubTasks()` for legacy/plugin reduced issue data with missing ids.
- Removed the stale `src/app/features/issue/issue.service.spec.ts`, which tested the removed multi-provider service map.

Rationale:

- Previous passes made non-calendar issue providers unreachable from UI, config, polling effects, plugin registration, and `IssueService`; keeping their directories left a high reintroduction risk and unnecessary bundle/type surface.
- Legacy keys are retained at the model boundary to avoid immediately breaking old backups/imports, but they no longer pull provider implementations into the app.

Verification:

- Grep confirms no runtime references under `src/app` to deleted provider paths:
  - `providers/jira`
  - `providers/gitlab`
  - `providers/gitea`
  - `providers/redmine`
  - `providers/open-project`
  - `providers/trello`
  - `providers/linear`
  - `providers/azure-devops`
  - `providers/nextcloud-deck`
- Remaining provider directories are only:
  - `src/app/features/issue/providers/caldav/`
  - `src/app/features/issue/providers/calendar/`
- `npm run checkFile` passed for:
  - `src/app/features/issue/issue.model.ts`
  - `src/app/features/issue/issue-content/issue-content.model.ts`
  - `src/app/features/issue/issue.service.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle is now ~11.27 MB; validation lazy chunk dropped to ~672 KB after removing provider-specific validation/type imports.

Remaining risk:

- Provider icon registrations and translation constants for old provider names may still exist in general UI/i18n assets.
- Polling effect source files/specs for issue providers still exist but are not registered; they can be deleted in a later focused pass.
- Old backups containing external issue provider records should still import as legacy-shaped data, but their provider-specific behavior is intentionally inert.

## Pass 21 completed: inert issue polling/two-way-sync effects removed

Simplified:

- Deleted issue polling effects and specs that were already unregistered from the root store:
  - `src/app/features/issue/store/poll-issue-updates.effects.ts`
  - `src/app/features/issue/store/poll-issue-updates.effects.spec.ts`
  - `src/app/features/issue/store/poll-to-backlog.effects.ts`
  - `src/app/features/issue/store/poll-to-backlog.effects.spec.ts`
- Deleted the unregistered generic issue two-way-sync effect and its private decision helper/spec:
  - `src/app/features/issue/two-way-sync/issue-two-way-sync.effects.ts`
  - `src/app/features/issue/two-way-sync/issue-two-way-sync.effects.spec.ts`
  - `src/app/features/issue/two-way-sync/compute-push-decisions.ts`
  - `src/app/features/issue/two-way-sync/compute-push-decisions.spec.ts`
- Kept the sync adapter registry/interface/model because calendar-provider plugins and CalDAV still use that boundary for calendar-event actions.

Rationale:

- Polling and generic issue sync were the old work-system automation paths. They were already not registered, so retaining them only increased reintroduction risk and test noise.
- Calendar/plugin event actions still need a smaller adapter boundary, so that part remains.

Verification:

- Search confirms no references to `PollIssueUpdatesEffects`, `PollToBacklogEffects`, `IssueTwoWaySyncEffects`, or `computePushDecisions` under `src/app`.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- The issue-provider store remains because calendar providers and old imported data still depend on it.
- Some legacy provider keys remain in model types as inert compatibility shapes.

## Pass 22 completed: old provider icons, helpers, and plugin migrations removed

Simplified:

- Removed orphan issue UI/helper files:
  - `src/app/features/issue/issue-header/`
  - `src/app/features/issue/issue-icon/`
  - `src/app/features/issue/mapping-helper/get-issue-provider-help-link.ts`
  - `src/app/features/issue/mapping-helper/get-issue-provider-tooltip.ts`
  - `src/app/features/issue/handle-issue-provider-http-error.ts`
- Reduced `ISSUE_PROVIDER_ICON_MAP`, `ISSUE_PROVIDER_HUMANIZED`, and `ISSUE_STR_MAP` to the calendar-compatible active surface.
- Removed old work-system SVG icon registration from `GlobalThemeService` and deleted the no-longer-referenced icon assets:
  - GitHub/GitLab/Jira/Gitea/Redmine/OpenProject/Trello/Linear/ClickUp/Azure DevOps/Nextcloud Deck icons.
- Removed old GitHub/ClickUp issue-provider migration logic from `issue-provider.reducer`; old records remain inert legacy entities instead of being converted back into removed plugins.
- Removed old Jira-only utilities/comments:
  - `src/app/util/format-jira-date.ts`
  - `src/app/util/format-jira-date.spec.ts`
  - `src/app/ui/pipes/jira-to-markdown.pipe.ts`
  - stale Jira debug banner/comment text
  - stale “jira only” search model comment

Rationale:

- The app should not keep visual affordances, migration paths, or helper utilities for providers that are no longer product-supported.
- Removing icon registration prevents hidden UI paths from accidentally rendering deleted provider identities.
- Removing old plugin migrations avoids rehydrating deleted GitHub/ClickUp issue providers from legacy data.

Verification:

- Focused grep confirms no references under `src/app` or `src/assets` to deleted provider paths/effects/helpers/icons:
  - deleted provider path imports
  - polling/two-way-sync effects
  - `jiraToMarkdown`
  - `formatJiraDate`
  - old issue-provider icon asset paths
- `npm run checkFile` passed for:
  - `src/app/features/issue/issue.const.ts`
  - `src/app/core/theme/global-theme.service.ts`
  - `src/app/features/issue/issue.service.ts`
  - `src/app/features/issue/providers/caldav/caldav-client.service.ts`
  - `src/app/features/issue/store/issue-provider.reducer.ts`
  - `src/app/core/banner/banner.service.ts`
  - `src/app/pages/search-page/search-page.model.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle is now ~11.26 MB.

Remaining risk:

- `src/assets/i18n/zh.json` still contains old provider translation groups; these can be deleted after mapping `T.F.*` references for each group.
- Privacy export still masks legacy provider keys like `gitlabBaseUrl`, `repo`, and `api_key`; this should remain for safety when users export old data.
- Legacy provider key unions remain in `issue.model.ts` to avoid breaking imports/backups, but behavior is intentionally inert.

## Pass 23 completed: removed old work-system translation groups

Simplified:

- Removed old provider translation key groups from `src/app/t.const.ts` and `src/assets/i18n/zh.json`:
  - `F.JIRA`
  - `F.GITLAB`
  - `F.GITEA`
  - `F.REDMINE`
  - `F.OPEN_PROJECT`
  - `F.NEXTCLOUD_DECK`
- Removed stale commented Jira references from `src/app/features/issue/common-issue-form-stuff.const.ts`.

Rationale:

- The provider implementations, icons, docs, and UI entry points were already removed. Keeping their translation keys could mislead future changes into restoring unsupported work-system integrations.
- Translation cleanup keeps the Chinese-first fork aligned with the reduced product surface.

Verification:

- Grep confirms no remaining `T.F.*` or `F.*` references for the removed provider groups under `src/app` or `src/assets`.
- `npm run checkFile` passed for:
  - `src/app/t.const.ts`
  - `src/assets/i18n/zh.json`
  - `src/app/features/issue/common-issue-form-stuff.const.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Generic `F.ISSUE` translations still include both CalDAV/plugin-compatible strings and some old polling/import strings; this is narrowed in the next pass.

## Pass 24 completed: removed issue-panel translation keys and unused issue polling service methods

Simplified:

- Removed stale issue-panel translation constants and Chinese strings:
  - `BN.SHOW_ISSUE_PANEL`
  - `F.ISSUE_PANEL`
  - `GCF.KEYBOARD.TOGGLE_ISSUE_PANEL`
  - `MH.TOGGLE_SHOW_ISSUE_PANEL`
- Removed unused issue polling/refresh methods from `IssueService`:
  - `getPollInterval()`
  - `checkAndImportNewIssuesToBacklogForProject()`
  - `refreshIssueTask()`
  - `refreshIssueTasks()`
- Removed now-unused `TranslateService` and `GlobalProgressBarService` dependencies from `IssueService`.

Rationale:

- The issue panel and polling effects were already deleted, so their labels and service methods were dead risk surface.
- Keeping old polling/refresh paths would preserve unsupported work-system behavior even after deleting effects.

Verification:

- Grep confirms no remaining references to:
  - `SHOW_ISSUE_PANEL`
  - `TOGGLE_ISSUE_PANEL`
  - `TOGGLE_SHOW_ISSUE_PANEL`
  - `ISSUE_PANEL`
  - old provider translation groups
  - removed `IssueService` polling/refresh methods
- `npm run checkFile` passed for:
  - `src/app/t.const.ts`
  - `src/assets/i18n/zh.json`
  - `src/app/features/issue/issue.service.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle remains about ~11.24 MB.

Remaining risk:

- `F.ISSUE.S.POLLING_CHANGES` remains because `GlobalProgressBarId.POLL` still references it as a generic progress label.
- Legacy provider key unions remain for old backup/import compatibility, but no active provider implementation, icon, panel, polling, or translation group remains for the removed work systems.

## Pass 25 completed: removed dead polling configuration fields and progress labels

Simplified:

- Removed polling/backlog options from shared calendar/issue provider form fields:
  - `isAutoAddToBacklog`
  - `isAutoPoll`
  - `pollingMode`
- Removed matching optional fields/type alias from `IssueProviderBase` in `issue.model.ts`.
- Removed stale progress labels/routes:
  - `PROGRESS_BAR_LABEL_MAP.POLL`
  - `PROGRESS_BAR_LABEL_MAP['/issue/']`
  - `T.GPB.JIRA_LOAD_ISSUE`
- Removed corresponding Chinese translation entries from `zh.json`.

Rationale:

- Issue polling effects and service methods were already removed; leaving polling settings in CalDAV/calendar provider forms would expose controls that no longer do anything.
- The old `/issue/` progress label was Jira-specific and no longer has a supported route/provider behind it.

Verification:

- Grep confirms no remaining `isAutoPoll`, `isAutoAddToBacklog`, `pollingMode`, `POLLING_CHANGES`, `POLLING_BACKLOG`, or `JIRA_LOAD_ISSUE` references under `src/app` / `src/assets`.
- `npm run checkFile` passed for:
  - `src/app/features/issue/common-issue-form-stuff.const.ts`
  - `src/app/features/issue/issue.model.ts`
  - `src/app/core-ui/global-progress-bar/global-progress-bar.const.ts`
  - `src/app/t.const.ts`
  - `src/assets/i18n/zh.json`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Generic issue translation keys still included some unused work-system-era issue content and status strings; narrowed in the next pass.

## Pass 26 completed: narrowed generic issue translations to active CalDAV/plugin surface

Simplified:

- Removed unused generic `F.ISSUE` constants and Chinese translations for old work-system issue content fields:
  - assignee, attachments, author, category, components, labels, comments, priority, related, status, story points, subtasks, worklog, etc.
- Removed unused generic issue status/dialog/two-way-sync translations that no active code referenced after polling/effect deletion:
  - import/update success strings
  - connection success/failure strings
  - plugin-not-installed/load-options/oauth strings
  - generic issue dialog group
  - generic two-way-sync group
- Kept only the `F.ISSUE` entries still referenced by active CalDAV/plugin-compatible paths:
  - default issue strings
  - default project/note/cross-origin labels
  - CalDAV content labels: summary/start/due date/description/location
  - active error/delete strings used by CalDAV and plugin adapter.

Rationale:

- After removing provider implementations and polling workflows, the generic `F.ISSUE` namespace still carried old team/work-system concepts.
- Narrowing the namespace reduces accidental reintroduction and makes remaining issue-shaped code clearly calendar/plugin-compatibility code, not a full issue tracker platform.

Verification:

- Grep confirms every remaining `T.F.ISSUE.*` reference outside `t.const.ts` is used by active CalDAV, plugin adapter, or shared provider config code.
- `npm run checkFile` passed for:
  - `src/app/t.const.ts`
  - `src/assets/i18n/zh.json`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle remains about ~11.23 MB; validation lazy chunk is about ~643 KB.

Remaining risk:

- Legacy provider key unions and inert data shapes still remain in `issue.model.ts` for old import/backup compatibility.
- Spec fixtures in unrelated reducer/archive tests still mention old provider keys (`JIRA`, `GITHUB`) to validate legacy task metadata behavior; these are tests-only compatibility references, not active runtime integrations.

## Pass 27 completed: separated active issue-provider keys from legacy compatibility keys

Simplified:

- Narrowed active issue-provider keys to only:
  - `CALDAV`
  - `ICAL`
  - `plugin:*`
- Moved old work-system identifiers into an explicit `LegacyIssueProviderKey` type for backup/import compatibility only:
  - Jira, GitLab, GitHub, ClickUp, OpenProject, Gitea, Trello, Redmine, Linear, Azure DevOps, Nextcloud Deck.
- Removed old provider constants from `issue.const.ts` (`JIRA_TYPE`, `GITHUB_TYPE`, etc.) and kept only CalDAV/iCal constants, labels, icons, and issue-string maps.
- Added an `ActiveIssueProvider` type and changed enabled-provider selection to filter out legacy keys, so legacy records cannot participate in active search/sync/runtime flows.
- Updated plugin registration guard from “built-in keys” to “reserved keys” and reserved both active and legacy provider identifiers, including `GITHUB` and `CLICKUP`, so plugins cannot recreate removed work-system providers under old identifiers.
- Cleaned plugin comments that still advertised old migrated keys such as `GITHUB` as registration examples.

Rationale:

- Previous passes removed implementations, UI, translations, and effects, but the key model still treated old work systems as first-class identifiers.
- This pass makes the boundary explicit: old keys may survive in imported historical task metadata, but only CalDAV, iCal, and prefixed plugins are valid active providers.

Verification:

- `npm run checkFile` passed for:
  - `src/app/features/issue/issue.model.ts`
  - `src/app/features/issue/issue.const.ts`
  - `src/app/features/issue/issue-provider.service.ts`
  - `src/app/features/issue/store/issue-provider.selectors.ts`
  - `src/app/features/issue/issue.service.ts`
  - `src/app/features/tasks/task.model.ts`
  - `src/app/plugins/plugin-bridge.service.ts`
  - `src/app/plugins/issue-provider/plugin-issue-provider.model.ts`
  - `src/app/plugins/issue-provider/plugin-issue-provider-registry.service.ts`
- Grep confirms no remaining `MigratedIssueProviderKey` or old provider `*_TYPE` constants under `src/app`.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle remains about ~11.23 MB.

Remaining risk:

- Legacy provider string literals remain intentionally in `issue.model.ts` and a small set of specs to preserve and verify historical data compatibility.
- Plugin issue-provider APIs still exist as an extension surface; they are now forced onto `plugin:*` or other non-reserved keys, but future product positioning may decide to remove or further constrain third-party issue-provider plugins.

## Pass 28 completed: constrained plugin issue-provider extension risk

Simplified / hardened:

- Plugin issue providers must now register under `plugin:*` keys when they provide a custom key; unprefixed custom keys are rejected.
- Removed stale plugin issue-provider metadata fields from the local registry model:
  - `defaultAutoAddToBacklog`
  - `allowPrivateNetwork`
- Forced plugin issue-provider HTTP helpers to use `allowPrivateNetwork: false` in:
  - plugin calendar event fetch
  - plugin time-block sync
  - plugin issue-provider adapter
  - plugin two-way sync adapter registration
- Kept `pollIntervalMs` because it still drives plugin calendar refresh cadence; it is scheduling metadata, not backlog auto-import by itself.

Rationale:

- After removing old work-system providers, plugins were still a possible bypass path: a plugin could register an unprefixed provider key, request private-network HTTP access, or carry auto-backlog semantics from the old issue-tracker model.
- For a Chinese-first personal/local todo app, plugin integrations should be explicit, namespaced, and network-constrained by default. Local Obsidian/AITodo integration should be designed deliberately rather than inheriting generic issue-tracker plugin privileges.

Verification:

- Grep confirms no remaining active references to:
  - `defaultAutoAddToBacklog`
  - `issueProviderKey?: string` in the issue-provider registry registration API
  - `allowPrivateNetwork: provider.allowPrivateNetwork`
  - `allowPrivateNetwork: registered.allowPrivateNetwork`
  - `registeredKey: key as IssueProviderKey`
- `npm run checkFile` passed for:
  - `src/app/plugins/issue-provider/plugin-issue-provider.model.ts`
  - `src/app/plugins/issue-provider/plugin-issue-provider-registry.service.ts`
  - `src/app/plugins/plugin-bridge.service.ts`
  - `src/app/features/calendar-integration/calendar-integration.service.ts`
  - `src/app/features/calendar-integration/time-block/time-block-sync.effects.ts`
  - `src/app/plugins/issue-provider/plugin-issue-provider-adapter.service.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle remains about ~11.23 MB.

Remaining risk:

- The generic plugin issue-provider adapter and sync adapter still exist. They are now safer and namespaced, but remain an extensibility surface that can reintroduce external work-system behavior if future plugins are installed.
- `PluginHttpService` still supports an `allowPrivateNetwork` option for other plugin contexts; issue-provider paths no longer pass it through, but a broader plugin security review is still pending.

## Pass 29 completed: removed private-network override from plugin HTTP surface

Simplified / hardened:

- Removed `PluginHttpHelperOpts.allowPrivateNetwork` and the ability for plugin HTTP helpers to opt into private/local network access.
- `PluginHttpService` now always blocks localhost, private IP ranges, link-local IPs, and cloud metadata endpoints for plugin HTTP requests.
- Removed explicit `{ allowPrivateNetwork: false }` call-site options because the safe behavior is now unconditional.
- Removed stale manifest/API fields from plugin issue-provider definitions:
  - `allowPrivateNetwork`
  - `defaultAutoAddToBacklog`
- Updated plugin API type docs so custom issue-provider keys must be `plugin:*`, not migrated built-in provider keys.
- Removed stale private-network/auto-backlog fields from bundled plugin-dev calendar manifests.

Rationale:

- Pass 28 stopped issue-provider paths from passing private-network access through, but the lower-level plugin HTTP API still exposed the option.
- For this fork's positioning as a personal local-first todo app, broad plugin SSRF/private-network capability is too risky and not needed for the current product direction. Local Obsidian/AITodo integration should be built as a deliberate first-party path instead of generic HTTP plugins reaching private hosts.

Verification:

- Grep confirms no remaining `allowPrivateNetwork`, `defaultAutoAddToBacklog`, `PluginHttpHelperOpts`, or `allowPrivateNetwork:` references under `src/app` and `packages`.
- `npm run checkFile` passed for:
  - `src/app/plugins/issue-provider/plugin-http.service.ts`
  - `src/app/features/calendar-integration/calendar-integration.service.ts`
  - `src/app/features/calendar-integration/time-block/time-block-sync.effects.ts`
  - `src/app/plugins/issue-provider/plugin-issue-provider-adapter.service.ts`
  - `src/app/plugins/plugin-bridge.service.ts`
  - `src/app/features/calendar-integration/calendar-integration.service.spec.ts`
  - `packages/plugin-api/src/issue-provider-types.ts`
  - `packages/plugin-api/dist/issue-provider-types.d.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle remains about ~11.23 MB.

Remaining risk:

- Plugin HTTP still allows public HTTP/HTTPS requests for installed plugins. That is narrower than private-network access, but still an external-network extension surface.
- The plugin-dev CalDAV sample can no longer reach self-hosted/private CalDAV endpoints through the generic plugin HTTP path. The fork already keeps built-in CalDAV support; future local/private integrations should go through first-party, reviewed code paths.

## Pass 30 completed: restricted plugin HTTP to HTTPS only

Simplified / hardened:

- Plugin HTTP requests now reject every non-HTTPS URL, including plain `http:`.
- Updated plugin HTTP specs so `http://example.com/api` is expected to fail rather than dispatch a request.
- Kept private/local network and cloud metadata blocking in place as a second defense layer for HTTPS URLs.

Rationale:

- Pass 29 removed private-network access, but plugins could still send credentials or task-derived data over plaintext public HTTP.
- For a personal local-first todo app, generic plugins should not be able to transmit sensitive data over unauthenticated cleartext transport. Built-in WebDAV/CalDAV remains a separate first-party path with its own user-visible configuration.

Verification:

- Grep confirms plugin HTTP no longer contains the previous `https || http` scheme allowance and the old “allow valid HTTP URLs” spec is gone.
- `npm run checkFile` passed for:
  - `src/app/plugins/issue-provider/plugin-http.service.ts`
  - `src/app/plugins/issue-provider/plugin-http.service.spec.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- `npm run test:file src/app/plugins/issue-provider/plugin-http.service.spec.ts -- --watch=false` built the browser test bundle but could not execute because this environment has no Chrome binary (`No binary for Chrome browser on your platform; set CHROME_BIN`).

Remaining risk:

- Plugin HTTP still allows external HTTPS requests for installed plugins. That is now encrypted and excludes local/private networks, but it remains an external integration surface.
- A future pass should decide whether generic plugin HTTP should be disabled entirely for this fork, allowlisted, or retained only for explicitly installed/trusted plugins.

## Pass 31 completed: stopped bundled issue-provider plugins from opening the plugin HTTP path

Simplified / hardened:

- Removed bundled discovery/loading entries for external calendar issue-provider plugins:
  - `assets/bundled-plugins/google-calendar-provider`
  - `assets/bundled-plugins/caldav-calendar-provider`
- Added a runtime guard so plugin issue-provider registration is ignored unless the plugin comes from the bundled plugin path.
- Kept the existing calendar-agenda-only guard; issue-provider plugin registration now requires both:
  - bundled plugin origin
  - `issueProvider.useAgendaView === true`

Rationale:

- Pass 30 made plugin HTTP HTTPS-only, but bundled Google/CalDAV issue-provider plugins still kept an external-network calendar plugin lane alive.
- This fork already keeps first-party CalDAV/iCal support. External calendar/issue-provider plugins are not part of the current Chinese-first personal local todo positioning and can reintroduce external work-system behavior.
- User-installed/uploaded plugins can no longer register as issue providers, so they cannot reach the issue-provider HTTP adapter path.

Verification:

- Grep confirms `google-calendar-provider` and `caldav-calendar-provider` are no longer referenced from `src/app/plugins` bundled plugin paths.
- `npm run checkFile` passed for:
  - `src/app/plugins/plugin.service.ts`
  - `src/app/plugins/plugin-bridge.service.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle remains about ~11.23 MB.

Remaining risk:

- `packages/plugin-dev/google-calendar-provider` and `packages/plugin-dev/caldav-calendar-provider` still exist as development examples and still declare `http` permissions, but they are no longer auto-discovered as bundled plugins and non-bundled issue-provider registration is ignored at runtime.
- Generic plugin APIs still exist for standard plugins; future passes can decide whether to remove plugin-dev external-calendar examples entirely or keep them as non-product development fixtures.

## Pass 32 completed: deleted external calendar issue-provider development examples

Simplified / deleted:

- Deleted plugin-dev external calendar issue-provider example packages:
  - `packages/plugin-dev/google-calendar-provider/`
  - `packages/plugin-dev/caldav-calendar-provider/`
- Removed both packages from `packages/plugin-dev/scripts/build-all.js`, so `npm run plugins:build` cannot rebuild or copy them back into bundled plugins.
- Deleted stale Google Calendar long-term planning docs that pointed at the removed provider implementation:
  - `docs/long-term-plans/google-calendar-integration-concept.md`
  - `docs/long-term-plans/google-calendar-provider-design.md`
- Removed the now-broken Google Calendar design reference from `docs/long-term-plans/caldav-vevent-expansion-design.md`.
- Reworded the calendar event model comment so it no longer advertises `plugin:google-calendar-provider` as an example provider.

Rationale:

- Pass 31 stopped runtime loading, but the full external calendar provider examples and build script entries still made it easy to reintroduce Google/CalDAV plugin issue providers later.
- Since this fork keeps first-party CalDAV/iCal support and is being repositioned as a personal local-first todo app, external calendar issue-provider examples are outside current scope and should not remain as active development affordances.

Verification:

- Grep confirms there are no remaining non-log references to `google-calendar-provider`, `caldav-calendar-provider`, `google-calendar-integration-concept`, or `google-calendar-provider-design` outside this audit document.
- Grep confirms no plugin-dev manifest still declares the `http` permission.
- `node -c packages/plugin-dev/scripts/build-all.js` passed.
- `npm run checkFile` passed for:
  - `packages/plugin-dev/scripts/build-all.js`
  - `docs/long-term-plans/caldav-vevent-expansion-design.md`
  - `src/app/features/calendar-integration/calendar-integration.model.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle remains about ~11.23 MB.

Remaining risk:

- The plugin API still exposes `PluginHttp` and issue-provider extension types for compatibility, but the external calendar examples and bundled loading path have now been removed.
- Further cleanup can decide whether to remove the generic issue-provider plugin API entirely or keep it as a dormant compatibility surface.

## Pass 33 completed: disabled plugin issue-provider registration at the bridge

Simplified / hardened:

- Changed `PluginBridgeService._registerIssueProvider()` into a compatibility no-op that always logs and refuses registration.
- Removed bridge-level code paths for plugin issue-provider activation:
  - provider validation and registration
  - reserved-key handling
  - plugin icon lookup for providers
  - plugin issue sync adapter registration
  - plugin HTTP helper creation from the bridge
- Removed unused bridge dependencies that existed only for plugin issue-provider registration:
  - `GlobalThemeService`
  - `IssueSyncAdapterRegistryService`
  - `PluginHttpService`
  - `createPluginSyncAdapter`
- Simplified plugin cleanup to unregister any legacy registry entry only; new issue-provider registrations are disabled.

Rationale:

- Pass 32 removed external calendar provider examples, but the bridge still contained the machinery to activate any future bundled issue-provider plugin and attach sync/HTTP behavior.
- This pass fails closed at the host boundary: older plugins may still call `registerIssueProvider()`, but the app ignores the request and does not create provider, sync, or HTTP runtime paths.

Verification:

- Grep confirms `PluginBridgeService` no longer references `PluginHttpService`, `createPluginSyncAdapter`, `IssueSyncAdapterRegistryService`, `GlobalThemeService`, reserved provider keys, or `_isPluginBundled`.
- `npm run checkFile` passed for `src/app/plugins/plugin-bridge.service.ts`.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle decreased slightly to about ~11.22 MB.

Remaining risk:

- Lower-level plugin issue-provider registry, adapter, sync adapter, and `PluginHttpService` files still exist for compatibility/tests, but the host bridge no longer exposes a registration path to them.
- Next cleanup can delete these now-unreachable lower-level plugin issue-provider runtime files and their tests if no first-party code still needs them.

## Pass 34 completed: deleted unreachable plugin issue-provider runtime

Simplified / deleted:

- Deleted lower-level plugin issue-provider runtime files that no longer had a host registration path:
  - `plugin-issue-provider-adapter.service.ts` and spec
  - `plugin-issue-provider-registry.service.ts` and spec
  - `plugin-http.service.ts` and spec
  - `plugin-sync-adapter.service.ts` and spec
- Deleted plugin calendar time-block sync runtime:
  - `time-block-sync.effects.ts`
  - `time-block-delete-sidecar.service.ts`
- Removed `TimeBlockSyncEffects` from `FeatureStoresModule`.
- Removed plugin issue-provider adapter/registry lookups from `IssueService`; issue service now routes only to active built-in CalDAV/iCal services.
- Removed plugin calendar fetching from `CalendarIntegrationService`; calendar schedule data now comes from iCal/CalDAV providers only.
- Simplified `CalendarEventActionsService`; plugin event delete/reschedule/link resolution paths are disabled, while iCal URL opening and create-as-task remain.
- Removed obsolete plugin issue-provider cleanup wiring from `PluginService` and `PluginBridgeService`.
- Cleaned affected specs and comments.

Rationale:

- Pass 33 disabled registration at the bridge, but leaving adapter/registry/HTTP/sync runtime code behind made future reattachment easy.
- This pass deletes the unreachable runtime so plugin issue-provider behavior is no longer a dormant implementation surface. The app keeps first-party iCal/CalDAV calendar behavior and avoids generic plugin network/sync paths.

Verification:

- Grep confirms no remaining references under `src/app` to:
  - `PluginIssueProviderRegistryService`
  - `PluginIssueProviderAdapterService`
  - `PluginHttpService`
  - `createPluginSyncAdapter`
  - deleted `plugin-*` issue-provider runtime filenames
  - `TimeBlockSyncEffects`
  - `TimeBlockDeleteSidecarService`
- Remaining `src/app/plugins/issue-provider/` contains only `plugin-issue-provider.model.ts` for type compatibility.
- `npm run checkFile` passed for touched files:
  - `src/app/features/calendar-integration/calendar-event-actions.service.ts`
  - `src/app/features/calendar-integration/calendar-integration.service.ts`
  - `src/app/features/calendar-integration/calendar-integration.service.spec.ts`
  - `src/app/features/calendar-integration/calendar-integration.model.ts`
  - `src/app/features/issue/issue.service.ts`
  - `src/app/features/tasks/task.service.ts`
  - `src/app/root-store/feature-stores.module.ts`
  - `src/app/plugins/plugin.service.ts`
  - `src/app/plugins/plugin-bridge.service.ts`
  - `src/app/plugins/plugin-bridge.service.spec.ts`
  - `src/app/plugins/plugin-bridge-counter.service.spec.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.
- Development frontend initial bundle is now about ~11.18 MB.

Remaining risk:

- Plugin API type packages still expose issue-provider and `PluginHttp` types for compatibility, and `plugin-api.ts` still exposes `registerIssueProvider()` as a no-op host call.
- Next pass can remove or deprecate the public plugin API issue-provider type surface if we want external plugin authors to stop seeing it entirely.

## Pass 35 completed: removed public plugin issue-provider API types

Simplified / deleted:

- Removed plugin issue-provider type exports from `packages/plugin-api`:
  - `packages/plugin-api/src/issue-provider-types.ts`
  - `packages/plugin-api/dist/issue-provider-types.d.ts`
  - `export * from './issue-provider-types'` in source and generated index declarations
- Removed issue-provider plugin manifest/API surface from `packages/plugin-api/src/types.ts` and generated `dist/types.d.ts`:
  - manifest `type: 'issueProvider'`
  - manifest `issueProvider` config
  - `PluginAPI.registerIssueProvider()`
- Removed app-side plugin issue-provider model compatibility file:
  - `src/app/plugins/issue-provider/plugin-issue-provider.model.ts`
- Narrowed active issue-provider model types to first-party CalDAV/iCal only; old `plugin:*` records are now legacy compatibility data instead of active providers.
- Removed issue-provider plugin checks from plugin management and task selectors.

Rationale:

- Pass 34 deleted the runtime implementation, but the public plugin API still taught plugin authors that issue providers and plugin HTTP-backed issue sync were supported.
- This pass removes the advertised extension surface so external work-system integrations are no longer encouraged or type-supported in this personal-local fork.

Verification:

- Grep confirms no remaining non-audit references under `packages/plugin-api`, `src/app/plugins`, or `src/app/features` to:
  - `IssueProviderPluginDefinition`
  - `IssueProviderManifestConfig`
  - `PluginHttp`
  - `PluginSearchResult`
  - `PluginIssue`
  - `issue-provider-types`
  - `PluginIssueProviderKey`
  - `isPluginIssueProvider`
  - `IssueProviderPluginType`
  - `manifest.issueProvider`
  - `type === 'issueProvider'`
- `npm run plugin-api:build` passed and regenerated the plugin API declarations without issue-provider exports.
- `npm run checkFile` passed for touched TS/DTS files.
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed.

Remaining risk:

- Runtime host classes still kept a compatibility no-op `registerIssueProvider()` / `unregisterIssueProvider()` path, so old plugin code could still call it and receive a warning even though no behavior remained.
- Next pass should remove that no-op runtime method entirely so the public API and runtime object match.

## Pass 36 completed: removed runtime plugin issue-provider compatibility methods

Simplified / deleted:

- Removed `PluginAPI.registerIssueProvider()` from the runtime API object.
- Removed plugin cleanup's stale `unregisterIssueProvider()` call.
- Removed `registerIssueProvider` / `unregisterIssueProvider` entries from `PluginBridgeService` bound methods.
- Deleted the private bridge `_registerIssueProvider()` no-op method.

Rationale:

- After Pass 35, the typed public plugin API no longer exposes issue-provider registration. Keeping a runtime no-op method made the removed API look semi-supported and preserved a stale compatibility seam.
- Removing the method aligns runtime behavior with the new typed API: issue-provider plugins are not a supported extension point in this fork.

Verification:

- Grep confirms no remaining non-audit references under `packages/plugin-api`, `src/app/plugins`, or `src/app/features` to:
  - `registerIssueProvider`
  - `unregisterIssueProvider`
  - `_registerIssueProvider`
  - `IssueProviderPluginDefinition`
  - `IssueProviderManifestConfig`
  - `PluginHttp`
  - `PluginSearchResult`
  - `PluginIssue`
  - `issue-provider-types`
  - `PluginIssueProviderKey`
  - `isPluginIssueProvider`
  - `IssueProviderPluginType`
  - `manifest.issueProvider`
  - `type === 'issueProvider'`
- `npm run checkFile` passed for:
  - `src/app/plugins/plugin-api.ts`
  - `src/app/plugins/plugin-bridge.service.ts`
- `npm run lint` passed.
- `npm run buildFrontend:dev` passed; development frontend initial bundle remains about ~11.18 MB.

Remaining risk:

- Documentation still contains generic references to legacy issue-provider data and the first-party CalDAV/iCal provider-shaped store. That is intentional for import/backup compatibility, but future cleanup should consider renaming this internal model away from “issue provider” once calendar compatibility is fully isolated.

## Pass 37 completed: cleaned user-facing wiki issue-provider wording

Simplified / clarified:

- Removed remaining user-facing wiki wording that implied generic issue providers still exist as an active integration concept.
- Updated sync/data docs to describe removed Jira/GitHub/etc. import paths as removed external work-system integrations, not a parallel issue-provider system.
- Reworded backup/export data descriptions to mention legacy calendar/import compatibility settings instead of active issue-provider settings.
- Reworded integration boundary docs to say “external work-system/importer” instead of “issue provider” where the concept is no longer product-facing.

Rationale:

- Passes 35–36 removed the public/runtime plugin issue-provider API, but wiki pages still taught users about issue providers as if they were an active category.
- User-facing docs should reflect the product positioning: personal local-first Todo first; old external work-system metadata is legacy compatibility only.

Verification:

- Grep confirms no remaining `issue provider` / `issue-provider` wording under `docs/wiki`.
- Code was not changed in this pass.

Remaining risk:

- Architecture docs under `docs/sync-and-op-log/` still reference internal issue-provider reducer/action names because those names remain in the state model for compatibility. Rename only after the internal CalDAV/iCal/calendar compatibility model is split or renamed in code.

## Pass 38 completed: removed redundant plugin manifest `type` field

Simplified / deleted:

- Removed the now-redundant `PluginManifest.type?: 'standard'` field from the plugin API source and generated declarations.
- Removed fallback `type: 'standard'` values from disabled/error plugin instances.
- Removed plugin management UI feature text that displayed plugin manifest type.
- Removed the now-unused Chinese translation key and typed translation constant for `PLUGINS.TYPE`.

Rationale:

- After issue-provider plugin support was removed, `type?: 'standard'` no longer represented a meaningful product distinction; every supported plugin is simply a normal plugin.
- Keeping a single-value type field made it easier to reintroduce specialized plugin classes later and kept dead UI/translation surface around.

Verification:

- Grep confirms no remaining references under `packages/plugin-api`, `src/app/plugins`, `packages/plugin-dev`, or `src/assets` to:
  - `type?: 'standard'`
  - `type: 'standard'`
  - `manifest.type`
  - `PLUGINS.TYPE`
- `npm run plugin-api:build` passed.
- `npm run checkFile` passed for:
  - `packages/plugin-api/src/types.ts`
  - `packages/plugin-api/dist/types.d.ts`
  - `src/app/plugins/plugin.service.ts`
  - `src/app/plugins/ui/plugin-management/plugin-management.component.ts`
  - `src/app/t.const.ts`
- `npx prettier --write src/assets/i18n/zh.json` completed.

Remaining risk:

- `Task.issueProviderId` / `issueType` remain in core task/archive/calendar paths for legacy imports and CalDAV/iCal behavior. Rename or split only after adding a migration/compatibility plan, because those fields are persisted user data.

## Pass 39 completed: renamed shared calendar provider form fields away from issue-provider wording

Simplified / renamed:

- Renamed shared CalDAV/iCal form-field helper file:
  - from `src/app/features/issue/common-issue-form-stuff.const.ts`
  - to `src/app/features/issue/calendar-provider-common-form-fields.const.ts`
- Renamed exported form-field constants from `ISSUE_PROVIDER_*` to `CALENDAR_PROVIDER_*`.
- Removed commented-out dead form field fragments and the unused `CROSS_ORIGIN_WARNING` export.
- Updated CalDAV and iCal provider config imports to use the new calendar-provider naming.

Rationale:

- The remaining CalDAV/iCal configuration path still lives in the legacy `features/issue` module for persisted-data compatibility, but its shared form helper no longer needs to advertise generic issue-provider concepts.
- This is a safe naming/dead-code cleanup that reduces concept leakage without touching persisted task fields or store keys.

Verification:

- Grep confirms no remaining references under `src/app/features/issue` to:
  - `common-issue-form-stuff`
  - `ISSUE_PROVIDER_COMMON_FORM_FIELDS`
  - `ISSUE_PROVIDER_FF_DEFAULT_PROJECT`
  - `CROSS_ORIGIN_WARNING`
- `npm run checkFile` passed for:
  - `src/app/features/issue/calendar-provider-common-form-fields.const.ts`
  - `src/app/features/issue/providers/caldav/caldav-cfg-form.const.ts`
  - `src/app/features/issue/providers/calendar/calendar.const.ts`

Remaining risk:

- The helper still uses the persisted `IssueProvider` type and `T.F.ISSUE.*` translation keys because CalDAV/iCal are still represented by the legacy provider model. A deeper rename should wait for a state-model migration plan.
