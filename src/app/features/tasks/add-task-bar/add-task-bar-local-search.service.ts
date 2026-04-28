import { inject, Injectable, WritableSignal } from '@angular/core';
import { forkJoin, from, Observable, of } from 'rxjs';
import {
  debounceTime,
  first,
  map,
  switchMap,
  take,
  tap,
  withLatestFrom,
} from 'rxjs/operators';
import { TaskService } from '../task.service';
import { WorkContextService } from '../../work-context/work-context.service';
import { ProjectService } from '../../project/project.service';
import { Project } from '../../project/project.model';
import { WorkContextType } from '../../work-context/work-context.model';
import { Task } from '../task.model';
import { AddTaskSuggestion } from './add-task-suggestions.model';
import { TaskLog } from '../../../core/log';

@Injectable({
  providedIn: 'root',
})
export class AddTaskBarLocalSearchService {
  private _taskService = inject(TaskService);
  private _workContextService = inject(WorkContextService);
  private _projectService = inject(ProjectService);

  getFilteredLocalTaskSuggestions$(
    inputText$: Observable<string>,
    isSearchExistingTasks$: Observable<boolean>,
    isLoading: WritableSignal<boolean>,
  ): Observable<AddTaskSuggestion[]> {
    return inputText$.pipe(
      tap(() => {
        isLoading.set(false);
      }),
      debounceTime(300),
      tap(() => {
        isLoading.set(true);
      }),
      withLatestFrom(this._workContextService.activeWorkContextTypeAndId$),
      switchMap(([searchTerm, { activeType, activeId }]) =>
        isSearchExistingTasks$.pipe(
          switchMap((isSearchMode) => {
            if (!isSearchMode) {
              // When search mode is OFF, don't search anything
              return of([]);
            }

            if (!searchTerm?.length) {
              return of([]);
            }

            // Personal fork: search mode only revives local tasks/backlog items.
            // External issue-provider lookup was intentionally removed.
            return activeType === WorkContextType.PROJECT
              ? this._searchForProject$(searchTerm, activeId)
              : this._searchForTag$(searchTerm, activeId);
          }),
        ),
      ),
      tap(() => {
        isLoading.set(false);
      }),
    );
  }

  private _searchForProject$(
    searchTerm: string,
    projectId: string,
  ): Observable<AddTaskSuggestion[]> {
    if (searchTerm && searchTerm.length > 0) {
      return this._workContextService.backlogTasks$.pipe(
        map((tasks) =>
          tasks
            .filter((task) => this._filterBacklog(searchTerm, task))
            .map((task) => ({
              title: task.title,
              taskId: task.id,
              projectId,
            })),
        ),
      );
    } else {
      return of([]);
    }
  }

  private _searchForTag$(
    searchTerm: string,
    currentTagId: string,
  ): Observable<AddTaskSuggestion[]> {
    if (searchTerm && searchTerm.length > 0) {
      return this._taskService.getAllParentWithoutTag$(currentTagId).pipe(
        take(1),
        map((tasks) =>
          tasks
            .filter((task) => this._filterBacklog(searchTerm, task))
            .map((task) => ({
              title: task.title,
              taskId: task.id,
              projectId: task.projectId,
              isFromOtherContextAndTagOnlySearch: true,
              tagIds: task.tagIds,
            })),
        ),
        switchMap((tasks) =>
          !!tasks.length
            ? forkJoin(
                tasks.map((task) => {
                  return from(this._getCtxForTaskSuggestion(task)).pipe(
                    first(),
                    map((ctx) => ({
                      ...task,
                      ctx: ctx
                        ? {
                            ...ctx,
                            icon: ctx.icon || null,
                          }
                        : undefined,
                    })),
                  );
                }),
              )
            : of([]),
        ),
      );
    } else {
      return of([]);
    }
  }

  private _filterBacklog(searchText: string, task: Task): boolean {
    try {
      return !!task.title?.toLowerCase().match(searchText.toLowerCase());
    } catch (e) {
      TaskLog.err('RegEx Error', e);
      return false;
    }
  }

  private async _getCtxForTaskSuggestion({
    projectId,
  }: AddTaskSuggestion): Promise<Project | undefined> {
    return await this._projectService.getByIdOnce$(projectId).toPromise();
  }
}
