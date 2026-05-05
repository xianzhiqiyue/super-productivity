import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { WorkContextService } from '../../features/work-context/work-context.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { WorkViewComponent } from '../../features/work-view/work-view.component';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { selectAllTasksWithSubTasks } from '../../features/tasks/store/task.selectors';
import { Task, TaskWithSubTasks } from '../../features/tasks/task.model';
import { DateService } from '../../core/date/date.service';
import { getDbDateStr } from '../../util/get-db-date-str';
import { TODAY_TAG } from '../../features/tag/tag.const';

@Component({
  selector: 'tag-task-page',
  templateUrl: './tag-task-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkViewComponent],
})
export class TagTaskPageComponent {
  private _workContextService = inject(WorkContextService);
  private _activatedRoute = inject(ActivatedRoute);
  private _store = inject(Store);
  private _dateService = inject(DateService);

  backlogTasks = toSignal(this._workContextService.backlogTasks$, { initialValue: [] });
  doneTasks = toSignal(this._workContextService.doneTasks$, { initialValue: [] });
  undoneTasks = toSignal(this._workContextService.undoneTasks$, { initialValue: [] });
  activeWorkContextId = toSignal(this._workContextService.activeWorkContextId$, {
    initialValue: null,
  });
  isRecentTodoView = toSignal(
    this._activatedRoute.queryParamMap.pipe(
      map((params) => params.get('range') === 'recent'),
    ),
    { initialValue: false },
  );
  allTasksWithSubTasks = toSignal(this._store.select(selectAllTasksWithSubTasks), {
    initialValue: [] as TaskWithSubTasks[],
  });
  recentUndoneTasks = computed(() => this._recentTasks(false));
  recentDoneTasks = computed(() => this._recentTasks(true));
  displayedUndoneTasks = computed(() =>
    this.isRecentTodoView() ? this.recentUndoneTasks() : this.undoneTasks(),
  );
  displayedDoneTasks = computed(() =>
    this.isRecentTodoView() ? this.recentDoneTasks() : this.doneTasks(),
  );
  viewMode = computed((): 'recent' | 'today' | 'default' => {
    if (this.isRecentTodoView()) {
      return 'recent';
    }
    return this.activeWorkContextId() === TODAY_TAG.id ? 'today' : 'default';
  });

  private _recentTasks(isDone: boolean): TaskWithSubTasks[] {
    const today = this._dateService.getLogicalTodayDate();
    const lastDay = new Date(today);
    lastDay.setDate(today.getDate() + 6);
    const todayStr = this._dateService.todayStr();
    const lastDayStr = getDbDateStr(lastDay);
    const startOfNextDayDiffMs = this._dateService.getStartOfNextDayDiffMs();

    return this.allTasksWithSubTasks()
      .filter((task) => {
        if (!task || task.parentId || task.isDone !== isDone) {
          return false;
        }
        const taskDay = this._taskDay(task, startOfNextDayDiffMs);
        const isTaskInRecentRange =
          !!taskDay &&
          ((!isDone && taskDay < todayStr) ||
            (taskDay >= todayStr && taskDay <= lastDayStr));
        const subTaskInRange = task.subTasks?.some((subTask) => {
          const subTaskDay = this._taskDay(subTask, startOfNextDayDiffMs);
          return (
            !!subTaskDay &&
            ((!isDone && subTaskDay < todayStr) ||
              (subTaskDay >= todayStr && subTaskDay <= lastDayStr))
          );
        });
        return isTaskInRecentRange || subTaskInRange;
      })
      .sort((a, b) => {
        const aDay = this._taskDay(a, startOfNextDayDiffMs) || '9999-12-31';
        const bDay = this._taskDay(b, startOfNextDayDiffMs) || '9999-12-31';
        return aDay.localeCompare(bDay) || a.title.localeCompare(b.title);
      });
  }

  private _taskDay(
    task: TaskWithSubTasks | Task,
    startOfNextDayDiffMs: number,
  ): string | null {
    if (task.dueWithTime) {
      return getDbDateStr(task.dueWithTime - startOfNextDayDiffMs);
    }
    return task.dueDay || null;
  }
}
