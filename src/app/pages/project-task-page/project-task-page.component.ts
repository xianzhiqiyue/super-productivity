import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WorkContextService } from '../../features/work-context/work-context.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { WorkViewComponent } from '../../features/work-view/work-view.component';
import { INBOX_PROJECT } from '../../features/project/project.const';

@Component({
  selector: 'work-view-page',
  templateUrl: './project-task-page.component.html',
  styleUrls: ['./project-task-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkViewComponent],
})
export class ProjectTaskPageComponent {
  workContextService = inject(WorkContextService);

  isShowBacklog = toSignal(
    this.workContextService.activeWorkContext$.pipe(
      map((workContext) => !!workContext.isEnableBacklog),
    ),
    { initialValue: false },
  );

  backlogTasks = toSignal(this.workContextService.backlogTasks$, { initialValue: [] });
  doneTasks = toSignal(this.workContextService.doneTasks$, { initialValue: [] });
  undoneTasks = toSignal(this.workContextService.undoneTasks$, { initialValue: [] });
  viewMode = toSignal(
    this.workContextService.activeWorkContextId$.pipe(
      map((id): 'inbox' | 'default' => (id === INBOX_PROJECT.id ? 'inbox' : 'default')),
    ),
    { initialValue: 'default' },
  );
}
