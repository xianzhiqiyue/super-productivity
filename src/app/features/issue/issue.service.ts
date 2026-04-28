import { inject, Injectable } from '@angular/core';
import { unique } from '../../util/unique';
import { generateCalendarTaskId } from '../calendar-integration/generate-calendar-task-id';
import {
  BuiltInIssueProviderKey,
  IssueData,
  IssueDataReduced,
  IssueIntegrationCfg,
  IssueProvider,
  IssueProviderKey,
  IssueProviderKeyOrLegacy,
  SearchResultItem,
  SearchResultItemWithProviderId,
} from './issue.model';
import { TaskAttachment } from '../tasks/task-attachment/task-attachment.model';
import { firstValueFrom, forkJoin, from, merge, Observable, of, Subject } from 'rxjs';
import {
  CALDAV_TYPE,
  ICAL_TYPE,
  ISSUE_PROVIDER_HUMANIZED,
  ISSUE_PROVIDER_ICON_MAP,
  ISSUE_STR_MAP,
  DEFAULT_ISSUE_STRS,
} from './issue.const';
import { TaskService } from '../tasks/task.service';
import { IssueTask, Task, TaskCopy } from '../tasks/task.model';
import { IssueServiceInterface } from './issue-service-interface';
import { catchError, map, switchMap } from 'rxjs/operators';
import { IssueLog } from '../../core/log';
import { CaldavCommonInterfacesService } from './providers/caldav/caldav-common-interfaces.service';
import { SnackService } from '../../core/snack/snack.service';
import { T } from '../../t.const';
import { CalendarCommonInterfacesService } from './providers/calendar/calendar-common-interfaces.service';
import { ICalIssueReduced } from './providers/calendar/calendar.model';
import { WorkContextType } from '../work-context/work-context.model';
import { WorkContextService } from '../work-context/work-context.service';
import { ProjectService } from '../project/project.service';
import { _MISSING_PROJECT_ } from '../project/project.const';
import { IssueProviderService } from './issue-provider.service';
import { CalendarIntegrationService } from '../calendar-integration/calendar-integration.service';
import { getCalendarEventIdCandidates } from '../calendar-integration/get-calendar-event-id-candidates';
import { Store } from '@ngrx/store';
import { selectEnabledIssueProviders } from './store/issue-provider.selectors';
import { getErrorTxt } from '../../util/get-error-text';
import { getDbDateStr } from '../../util/get-db-date-str';
import { TODAY_TAG } from '../tag/tag.const';
import typia from 'typia';
import { NavigateToTaskService } from '../../core-ui/navigate-to-task/navigate-to-task.service';

@Injectable({
  providedIn: 'root',
})
export class IssueService {
  private _taskService = inject(TaskService);
  private _caldavCommonInterfaceService = inject(CaldavCommonInterfacesService);
  private _calendarCommonInterfaceService = inject(CalendarCommonInterfacesService);
  private _issueProviderService = inject(IssueProviderService);
  private _workContextService = inject(WorkContextService);
  private _snackService = inject(SnackService);
  private _projectService = inject(ProjectService);
  private _calendarIntegrationService = inject(CalendarIntegrationService);
  private _store = inject(Store);
  private _navigateToTaskService = inject(NavigateToTaskService);

  ISSUE_SERVICE_MAP: { [key: string]: IssueServiceInterface } = {
    [CALDAV_TYPE]: this._caldavCommonInterfaceService,
    [ICAL_TYPE]: this._calendarCommonInterfaceService,
  };

  ISSUE_REFRESH_MAP: {
    [issueProviderId: string]: { [issueId: string]: Subject<IssueData> };
  } = {};

  testConnection(issueProviderCfg: IssueProvider): Promise<boolean> {
    const service = this._getService(issueProviderCfg.issueProviderKey);
    if (!service) {
      return Promise.resolve(false);
    }
    return service.testConnection(issueProviderCfg as IssueIntegrationCfg);
  }

  getById(
    issueType: IssueProviderKey,
    id: string | number,
    issueProviderId: string,
  ): Promise<IssueData | null> {
    const service = this._getService(issueType);
    if (!service) {
      return Promise.resolve(null);
    }
    return service.getById(id, issueProviderId);
  }

  // Keep Observable version for components that need real-time updates via refresh
  getById$(
    issueType: IssueProviderKey,
    id: string | number,
    issueProviderId: string,
  ): Observable<IssueData | null> {
    // account for (manual) issue refreshing
    if (!this.ISSUE_REFRESH_MAP[issueProviderId]) {
      this.ISSUE_REFRESH_MAP[issueProviderId] = {};
    }
    if (!this.ISSUE_REFRESH_MAP[issueProviderId][id]) {
      this.ISSUE_REFRESH_MAP[issueProviderId][id] = new Subject<IssueData>();
    }
    const service = this._getService(issueType);
    if (!service) {
      return of(null);
    }
    return from(service.getById(id, issueProviderId)).pipe(
      switchMap((issue) => merge(of(issue), this.ISSUE_REFRESH_MAP[issueProviderId][id])),
    );
  }

  searchIssues(
    searchTerm: string,
    issueProviderId: string,
    issueProviderKey: IssueProviderKey,
    isEmptySearch = false,
  ): Promise<SearchResultItem[]> {
    // check if text is more than just special chars
    if (searchTerm.replace(/[^\p{L}\p{N}]+/gu, '').length === 0 && !isEmptySearch) {
      return Promise.resolve([]);
    }
    const service = this._getService(issueProviderKey);
    if (!service) {
      return Promise.resolve([]);
    }
    return service.searchIssues(searchTerm, issueProviderId);
  }

  searchAllEnabledIssueProviders$(
    searchTerm: string,
  ): Observable<SearchResultItemWithProviderId[]> {
    return this._store.select(selectEnabledIssueProviders).pipe(
      switchMap((enabledProviders) => {
        if (enabledProviders.length === 0) {
          return of([]);
        }

        const searchObservables = enabledProviders.map((provider) =>
          from(
            this.searchIssues(searchTerm, provider.id, provider.issueProviderKey),
          ).pipe(
            map((results) =>
              results.map((result) => ({
                ...result,
                issueProviderId: provider.id,
              })),
            ),
            catchError((err: unknown) => {
              this._snackService.open({
                svgIco: this._getProviderIcon(provider.issueProviderKey),
                msg: T.F.ISSUE.S.ERR_GENERIC,
                type: 'ERROR',
                translateParams: {
                  issueProviderName: this._getProviderName(provider.issueProviderKey),
                  errTxt: getErrorTxt(err),
                },
              });
              // Re-throw original error to preserve stack trace
              throw err;
            }),
          ),
        );
        return forkJoin(searchObservables).pipe(map((results) => results.flat()));
      }),
    );
  }

  issueLink(
    issueType: IssueProviderKey,
    issueId: string | number,
    issueProviderId: string,
  ): Promise<string> {
    const service = this._getService(issueType);
    if (!service) {
      return Promise.resolve('');
    }
    return service.issueLink(issueId, issueProviderId);
  }

  getMappedAttachments(
    issueType: IssueProviderKey,
    issueDataIN: IssueData,
  ): TaskAttachment[] {
    const service = this._getService(issueType);
    if (!service?.getMappedAttachments) {
      return [];
    }
    return service.getMappedAttachments(issueDataIN);
  }

  // TODO given we have issueProvider available, we could also just pass that

  async addTaskFromIssue({
    issueDataReduced,
    issueProviderId,
    issueProviderKey,
    additional = {},
    isAddToBacklog = false,
    isForceDefaultProject = false,
  }: {
    issueDataReduced: IssueDataReduced;
    issueProviderId: string;
    issueProviderKey: IssueProviderKey;
    additional?: Partial<Task>;
    isAddToBacklog?: boolean;
    isForceDefaultProject?: boolean;
  }): Promise<string | undefined> {
    if (!issueDataReduced || !issueDataReduced.id || !issueProviderId) {
      throw new Error('No issueData');
    }

    const issueIdCandidates = this._getIssueIdCandidates(
      issueProviderKey,
      issueDataReduced,
    );

    if (
      await this._checkAndHandleIssueAlreadyAdded(
        issueProviderKey,
        issueProviderId,
        issueDataReduced.id.toString(),
        { issueIdCandidates },
      )
    ) {
      return undefined;
    }

    // For calendar events, use deterministic ID to prevent duplicates across devices
    if (issueProviderKey === ICAL_TYPE) {
      additional = {
        ...additional,
        id: generateCalendarTaskId(issueProviderId, issueDataReduced.id.toString()),
      };
    }

    const {
      title = null,
      related_to,
      ...additionalFromProviderIssueService
    } = this._getAddTaskData(issueProviderKey, issueDataReduced);
    IssueLog.log({
      related_to,
      additionalKeys: Object.keys(additionalFromProviderIssueService),
    });

    const getTaskDefaults = async (): Promise<Partial<TaskCopy>> => {
      const providerCfg = await this._issueProviderService
        .getCfgOnce$(issueProviderId, issueProviderKey)
        .toPromise();
      const defaultProjectId = providerCfg.defaultProjectId;
      const defaultTagIds = (providerCfg.defaultTagIds || []).filter(
        (id) => id !== TODAY_TAG.id,
      );
      const defaultNote = providerCfg.defaultNote;

      if (typeof this._workContextService.activeWorkContextId !== 'string') {
        throw new Error('No active work context id');
      }

      const result: Partial<TaskCopy> = {};
      if (
        defaultNote &&
        !(additionalFromProviderIssueService as Partial<TaskCopy>).notes
      ) {
        result.notes = defaultNote;
      }

      if (
        this._workContextService.activeWorkContextType === WorkContextType.PROJECT &&
        !isForceDefaultProject
      ) {
        result.projectId =
          defaultProjectId || this._workContextService.activeWorkContextId;
        if (defaultTagIds.length) {
          result.tagIds = [...defaultTagIds];
        }
        return result;
      } else {
        const contextTagIds =
          this._workContextService.activeWorkContextType === WorkContextType.TAG &&
          this._workContextService.activeWorkContextId !== TODAY_TAG.id
            ? [this._workContextService.activeWorkContextId]
            : [];
        result.tagIds = unique([...contextTagIds, ...defaultTagIds]);
        result.projectId = defaultProjectId || undefined;
        return result;
      }
    };

    const taskData = {
      issueType: issueProviderKey,
      issueProviderId: issueProviderId,
      issueId: issueDataReduced.id.toString(),
      issueWasUpdated: false,
      issueLastUpdated: Date.now(),
      // Default plan for today unless a precise time is provided by provider.
      // Skip when going to backlog — a backlog task that's also "due today"
      // shows up in the Today tab, defeating the point of the backlog.
      ...(isAddToBacklog ? {} : { dueDay: getDbDateStr() }),
      ...additionalFromProviderIssueService,
      ...(await getTaskDefaults()),
      ...additional,
    };

    // If a precise start time is provided by the provider, avoid setting dueDay as well
    if ((taskData as Partial<TaskCopy>).dueWithTime) {
      (taskData as Partial<TaskCopy>).dueDay = undefined;
    }

    let taskId: string | undefined;

    if (related_to) {
      taskId = await this._tryAddSubTask({
        title: title as string,
        taskData,
        issueParentId: related_to,
        issueProviderId,
        issueProviderKey,
      });
    }

    // add new task (also fallback when parent id of subtask is not found)
    if (!taskId) {
      taskId = taskData.dueWithTime
        ? await this._taskService.addAndSchedule(title, taskData, taskData.dueWithTime)
        : this._taskService.add(title, isAddToBacklog, taskData);

      // TODO more elegant solution for skipped calendar events
      if (issueProviderKey === ICAL_TYPE) {
        this._calendarIntegrationService.skipCalendarEvent(
          issueDataReduced as ICalIssueReduced,
        );
      }

      // Handle subtasks if provider supports it
      if (this._getService(issueProviderKey)?.getSubTasks && taskId) {
        await this._addSubTasks(
          issueDataReduced,
          taskId,
          issueProviderId,
          issueProviderKey,
        );
      }
    }

    return taskId;
  }

  private async _addSubTasks(
    issueDataReduced: IssueDataReduced,
    parentTaskId: string,
    issueProviderId: string,
    issueProviderKey: IssueProviderKey,
  ): Promise<void> {
    const provider = this._getService(issueProviderKey);
    if (!provider?.getSubTasks) {
      return;
    }
    if (issueDataReduced.id === undefined || issueDataReduced.id === null) {
      return;
    }
    try {
      const subtasks = await provider.getSubTasks(
        issueDataReduced.id,
        issueProviderId,
        issueDataReduced,
      );

      if (!subtasks || subtasks.length === 0) {
        return;
      }

      for (const subtask of subtasks) {
        if (subtask.id === undefined || subtask.id === null) {
          continue;
        }
        const subTaskData = this._getAddTaskData(issueProviderKey, subtask);
        const { title: subTaskTitle, ...subTaskAdditional } = subTaskData;

        await this._taskService.addSubTaskTo(parentTaskId, {
          title: subTaskTitle,
          issueType: issueProviderKey,
          issueProviderId: issueProviderId,
          issueId: subtask.id.toString(),
          issueWasUpdated: false,
          issueLastUpdated: Date.now(),
          ...subTaskAdditional,
        });
      }
    } catch (e) {
      IssueLog.warn('Failed to add subtasks for ' + issueProviderKey, e);
    }
  }

  private async _tryAddSubTask({
    title,
    taskData,
    issueParentId,
    issueProviderId,
    issueProviderKey,
  }: {
    title: string;
    taskData: Partial<Task>;
    issueParentId: string;
    issueProviderId: string;
    issueProviderKey: IssueProviderKey;
  }): Promise<string | undefined> {
    const parentTask = await this._taskService.checkForTaskWithIssueEverywhere(
      issueParentId,
      issueProviderKey,
      issueProviderId,
    );

    if (parentTask) {
      const subTaskData = { title, ...taskData } as Partial<TaskCopy>;
      // Ensure invariants for sub-tasks as well
      if (subTaskData.dueWithTime) {
        subTaskData.dueDay = undefined;
      }
      return this._taskService.addSubTaskTo(parentTask.task.id, subTaskData);
    }

    return undefined;
  }

  private async _checkAndHandleIssueAlreadyAdded(
    issueType: IssueProviderKey,
    issueProviderId: string,
    issueId: string,
    opts?: { issueIdCandidates?: string[] },
  ): Promise<boolean> {
    const idsToCheck = Array.from(
      new Set(
        opts?.issueIdCandidates && opts.issueIdCandidates.length
          ? [issueId, ...opts.issueIdCandidates]
          : [issueId],
      ),
    );

    let res: Awaited<
      ReturnType<typeof this._taskService.checkForTaskWithIssueEverywhere>
    > | null = null;
    for (const candidateId of idsToCheck) {
      res = await this._taskService.checkForTaskWithIssueEverywhere(
        candidateId,
        issueType,
        issueProviderId,
      );
      if (res) {
        break;
      }
    }

    if (res?.isFromArchive) {
      this._taskService.restoreTask(res.task, res.subTasks || []);
      this._snackService.open({
        ico: 'info',
        msg: T.F.TASK.S.FOUND_RESTORE_FROM_ARCHIVE,
        translateParams: { title: res.task.title },
      });
      return true;
    } else if (res?.task) {
      if (
        res.task.projectId &&
        res.task.projectId === this._workContextService.activeWorkContextId
      ) {
        // If the existing task is already in this project's backlog, don't
        // yank it to Today — that's the whole point of the backlog. Without
        // this guard, every poll that surfaces an already-imported issue
        // promotes the task, which spams Today with issues the user
        // consciously parked in Backlog.
        const project = await firstValueFrom(
          this._projectService.getByIdOnce$(res.task.projectId),
        );
        const isInBacklog = !!project?.backlogTaskIds?.includes(res.task.id);
        if (isInBacklog) {
          const taskId = res.task.id;
          this._snackService.open({
            ico: 'info',
            msg: T.F.TASK.S.TASK_ALREADY_EXISTS,
            translateParams: { title: res.task.title },
            actionStr: T.F.TASK.S.GO_TO_TASK,
            actionFn: () => {
              this._navigateToTaskService.navigate(taskId, false);
            },
          });
          return true;
        }
        this._projectService.moveTaskToTodayList(res.task.id, res.task.projectId);
        this._snackService.open({
          ico: 'arrow_upward',
          msg: T.F.TASK.S.FOUND_MOVE_FROM_BACKLOG,
          translateParams: { title: res.task.title },
        });
        return true;
      } else if (issueType === ICAL_TYPE) {
        // For calendar events, don't move to today - just show snackbar with navigation
        const taskId = res.task.id;
        this._snackService.open({
          ico: 'info',
          msg: T.F.TASK.S.TASK_ALREADY_EXISTS,
          translateParams: { title: res.task.title },
          actionStr: T.F.TASK.S.GO_TO_TASK,
          actionFn: () => {
            this._navigateToTaskService.navigate(taskId, false);
          },
        });
        return true;
      } else {
        const taskWithTaskSubTasks = await this._taskService
          .getByIdWithSubTaskData$(res.task.id)
          .toPromise();
        this._taskService.moveToCurrentWorkContext(taskWithTaskSubTasks);
        this._snackService.open({
          ico: 'arrow_upward',
          msg: T.F.TASK.S.FOUND_MOVE_FROM_OTHER_LIST,
          translateParams: {
            title: res.task.title,
            contextTitle: res.task.projectId
              ? ((await this._projectService.getByIdOnce$(res.task.projectId).toPromise())
                  ?.title ?? _MISSING_PROJECT_)
              : 'another tag',
          },
        });
        return true;
      }
    }

    return false;
  }

  private _getService(key: IssueProviderKeyOrLegacy): IssueServiceInterface | undefined {
    return this.ISSUE_SERVICE_MAP[key];
  }

  private _getProviderIcon(key: IssueProviderKey): string {
    return ISSUE_PROVIDER_ICON_MAP[key as BuiltInIssueProviderKey] ?? 'calendar';
  }

  private _getProviderName(key: IssueProviderKey): string {
    return ISSUE_PROVIDER_HUMANIZED[key as BuiltInIssueProviderKey] ?? key;
  }

  private _getIssueStrings(key: IssueProviderKey): {
    ISSUE_STR: string;
    ISSUES_STR: string;
  } {
    return ISSUE_STR_MAP[key] ?? DEFAULT_ISSUE_STRS;
  }

  private _getAddTaskData(
    issueProviderKey: IssueProviderKey,
    issueReduced: IssueDataReduced,
  ): IssueTask {
    const service = this._getService(issueProviderKey);
    if (!service?.getAddTaskData) {
      throw new Error('Issue method not available');
    }
    const r = service.getAddTaskData(issueReduced);
    typia.assert<IssueTask>(r);
    return r;
  }

  private _getIssueIdCandidates(
    issueProviderKey: IssueProviderKey,
    issueDataReduced: IssueDataReduced,
  ): string[] | undefined {
    if (issueProviderKey !== ICAL_TYPE) {
      return undefined;
    }
    return getCalendarEventIdCandidates(issueDataReduced as ICalIssueReduced);
  }

  // TODO if we need to refresh data on after add, this is how we would do it
  // try {
  //   const freshIssueData = await this.ISSUE_SERVICE_MAP[issueProviderKey]
  //     .getById$(issueDataReduced.issueData.id, issueProvider.id)
  //     .toPromise();
  //   // eslint-disable-next-line @typescript-eslint/no-shadow
  //   const { title = null, ...additionalFields } =
  //     this.ISSUE_SERVICE_MAP[issueProviderKey].getAddTaskData(freshIssueData);
  //   this._taskService.update(taskId, {});
  // } catch (e) {
  //   IssueLog.err(e);
  //   this._taskService.remove(taskId);
  //   // TODO show error msg
  // }
}
