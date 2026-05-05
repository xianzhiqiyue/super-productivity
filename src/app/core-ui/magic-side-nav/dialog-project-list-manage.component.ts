import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';

import { selectUnarchivedVisibleProjects } from '../../features/project/store/project.selectors';
import { Project } from '../../features/project/project.model';
import { ProjectService } from '../../features/project/project.service';
import { DialogConfirmComponent } from '../../ui/dialog-confirm/dialog-confirm.component';
import { T } from '../../t.const';
import { WorkContextService } from '../../features/work-context/work-context.service';
import { Router } from '@angular/router';

@Component({
  selector: 'dialog-project-list-manage',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  templateUrl: './dialog-project-list-manage.component.html',
  styleUrl: './dialog-project-list-manage.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogProjectListManageComponent {
  private readonly _dialogRef = inject(MatDialogRef<DialogProjectListManageComponent>);
  private readonly _dialog = inject(MatDialog);
  private readonly _store = inject(Store);
  private readonly _projectService = inject(ProjectService);
  private readonly _workContextService = inject(WorkContextService);
  private readonly _router = inject(Router);

  readonly projects = toSignal(this._store.select(selectUnarchivedVisibleProjects), {
    initialValue: [],
  });

  close(): void {
    this._dialogRef.close();
  }

  async editProject(project: Project): Promise<void> {
    const { DialogCreateProjectComponent } =
      await import('../../features/project/dialogs/create-project/dialog-create-project.component');
    this._dialog.open(DialogCreateProjectComponent, {
      restoreFocus: true,
      panelClass: 'create-project-dialog-panel',
      data: project,
    });
  }

  async deleteProject(project: Project): Promise<void> {
    const isConfirmed = await firstValueFrom(
      this._dialog
        .open(DialogConfirmComponent, {
          restoreFocus: true,
          data: {
            message: T.F.PROJECT.D_DELETE.MSG,
            translateParams: { title: project.title },
          },
        })
        .afterClosed(),
    );

    if (!isConfirmed) {
      return;
    }

    if (this._workContextService.activeWorkContextId === project.id) {
      await this._router.navigateByUrl('/');
    }
    await this._projectService.remove(project);
  }
}
