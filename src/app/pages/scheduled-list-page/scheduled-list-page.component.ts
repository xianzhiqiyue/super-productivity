import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { WorkViewComponent } from '../../features/work-view/work-view.component';
import { selectAllTasksWithSubTasks } from '../../features/tasks/store/task.selectors';
import { Task, TaskWithSubTasks } from '../../features/tasks/task.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { DateService } from '../../core/date/date.service';
import { getDbDateStr } from '../../util/get-db-date-str';
import { setActiveWorkContext } from '../../features/work-context/store/work-context.actions';
import { TODAY_TAG } from '../../features/tag/tag.const';
import { WorkContextType } from '../../features/work-context/work-context.model';

@Component({
  selector: 'scheduled-list-page',
  templateUrl: './scheduled-list-page.component.html',
  styleUrls: ['./scheduled-list-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkViewComponent],
})
export class ScheduledListPageComponent {
  private readonly _store = inject(Store);
  private readonly _dateService = inject(DateService);

  allTasksWithSubTasks = toSignal(this._store.select(selectAllTasksWithSubTasks), {
    initialValue: [] as TaskWithSubTasks[],
  });
  recentUndoneTasks = computed(() => this._recentTasks(false));
  recentDoneTasks = computed(() => this._recentTasks(true));

  constructor() {
    this._store.dispatch(
      setActiveWorkContext({ activeId: TODAY_TAG.id, activeType: WorkContextType.TAG }),
    );
  }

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
