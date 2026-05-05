import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Project, ProjectCopy } from '../../project.model';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../project.service';
import { DEFAULT_PROJECT } from '../../project.const';
import { SS } from '../../../../core/persistence/storage-keys.const';
import { Subscription } from 'rxjs';
import {
  loadFromSessionStorage,
  saveToSessionStorage,
} from '../../../../core/persistence/local-storage';
import { getRandomWorkContextColor } from '../../../work-context/work-context-color';
import { MatIcon } from '@angular/material/icon';
import { MenuTreeService } from '../../../menu-tree/menu-tree.service';

@Component({
  selector: 'dialog-create-project',
  templateUrl: './dialog-create-project.component.html',
  styleUrls: ['./dialog-create-project.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MatIcon],
})
export class DialogCreateProjectComponent implements OnInit, OnDestroy {
  private _project = inject<Project>(MAT_DIALOG_DATA);
  private _projectService = inject(ProjectService);
  private _menuTreeService = inject(MenuTreeService);
  private _matDialogRef =
    inject<MatDialogRef<DialogCreateProjectComponent>>(MatDialogRef);

  projectData: ProjectCopy | Partial<ProjectCopy> = {
    ...DEFAULT_PROJECT,
    title: '',
    theme: { ...DEFAULT_PROJECT.theme, primary: getRandomWorkContextColor() },
  };

  activeCreateMode: 'project' | 'folder' = 'project';

  readonly projectQuickNames = ['工作', '生活', '学习', '书影音', '项目-X'];
  readonly folderQuickNames = ['个人', '团队', '项目', '资料', '归档'];
  readonly presetColors = [
    '#11a8aa',
    '#f36059',
    '#ff7e24',
    '#3d7fb8',
    '#43abc0',
    '#f35d91',
    '#555555',
    '#5a95f5',
    '#19b800',
    '#9b55c8',
    '#e4e52a',
  ];

  private _subs: Subscription = new Subscription();
  private _isSaveTmpProject: boolean = false;

  ngOnInit(): void {
    if (this._project) {
      this.projectData = { ...this._project };
    } else {
      const ssVal: any = loadFromSessionStorage(SS.PROJECT_TMP);
      if (ssVal) {
        this.projectData = {
          ...DEFAULT_PROJECT,
          ...ssVal,
          title: ssVal.title || '',
        };
      }
      this._isSaveTmpProject = true;

      this._matDialogRef.afterClosed().subscribe(() => {
        const projectDataToSave: Project | Partial<Project> = {
          ...this.projectData,
        };
        if (this._isSaveTmpProject) {
          saveToSessionStorage(SS.PROJECT_TMP, projectDataToSave);
        }
      });
    }
  }

  ngOnDestroy(): void {
    this._subs.unsubscribe();
  }

  canSubmit(): boolean {
    return !!this.projectData.title?.trim();
  }

  isEditMode(): boolean {
    return !!this.projectData.id;
  }

  getQuickNames(): string[] {
    return this.activeCreateMode === 'project'
      ? this.projectQuickNames
      : this.folderQuickNames;
  }

  setQuickName(name: string): void {
    this.projectData = {
      ...this.projectData,
      title: name,
    };
  }

  setColor(color: string): void {
    this.projectData = {
      ...this.projectData,
      theme: {
        ...DEFAULT_PROJECT.theme,
        ...this.projectData.theme,
        primary: color,
      },
    };
  }

  onNativeColorChange(event: Event): void {
    const color = (event.target as HTMLInputElement).value;
    if (color) {
      this.setColor(color);
    }
  }

  submit(): void {
    const title = this.projectData.title?.trim();
    if (!title) {
      return;
    }

    if (this.activeCreateMode === 'folder') {
      this._menuTreeService.createProjectFolder(
        title,
        null,
        this.projectData.theme?.primary,
      );
      this._isSaveTmpProject = false;
      sessionStorage.removeItem(SS.PROJECT_TMP);
      this._matDialogRef.close();
      return;
    }

    const projectDataToSave: Project | Partial<Project> = {
      ...this.projectData,
      title,
      icon: this.projectData.icon || 'fiber_manual_record',
      theme: {
        ...DEFAULT_PROJECT.theme,
        ...this.projectData.theme,
      },
    };

    let newProjectId: string | undefined;
    if (projectDataToSave.id) {
      this._projectService.update(projectDataToSave.id, projectDataToSave);
    } else {
      newProjectId = this._projectService.add(projectDataToSave);
    }
    this._isSaveTmpProject = false;
    sessionStorage.removeItem(SS.PROJECT_TMP);

    this._matDialogRef.close(newProjectId);
  }

  cancelEdit(): void {
    this._matDialogRef.close();
  }
}
