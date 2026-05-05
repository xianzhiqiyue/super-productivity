import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { HideSubTasksMode, TaskDetailTargetPanel, TaskWithSubTasks } from '../task.model';
import { TaskAttachmentService } from '../task-attachment/task-attachment.service';
import { of } from 'rxjs';
import { delay, distinctUntilChanged, map, skip, switchMap } from 'rxjs/operators';
import { T } from '../../../t.const';
import { TaskService } from '../task.service';
import {
  expandAnimation,
  expandFadeInOnlyAnimation,
} from '../../../ui/animations/expand.ani';
import { fadeAnimation } from '../../../ui/animations/fade.ani';
import { swirlAnimation } from '../../../ui/animations/swirl-in-out.ani';
import { DialogTimeEstimateComponent } from '../dialog-time-estimate/dialog-time-estimate.component';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogContent,
  MatDialogRef,
} from '@angular/material/dialog';
import { DialogEditTaskRepeatCfgComponent } from '../../task-repeat-cfg/dialog-edit-task-repeat-cfg/dialog-edit-task-repeat-cfg.component';
import { TaskRepeatCfgService } from '../../task-repeat-cfg/task-repeat-cfg.service';
import { TaskDetailItemComponent } from './task-additional-info-item/task-detail-item.component';
import { HISTORY_STATE, IS_ELECTRON } from '../../../app.constants';
import { LayoutService } from '../../../core-ui/layout/layout.service';
import { devError } from '../../../util/dev-error';
import { IS_MOBILE } from '../../../util/is-mobile';
import { GlobalConfigService } from '../../config/global-config.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { getTaskRepeatInfoText } from './get-task-repeat-info-text.util';
import { DateTimeFormatService } from '../../../core/date-time-format/date-time-format.service';
import { IS_TOUCH_PRIMARY } from '../../../util/is-mouse-primary';
import { DialogScheduleTaskComponent } from '../../planner/dialog-schedule-task/dialog-schedule-task.component';
import { DialogDeadlineComponent } from '../dialog-deadline/dialog-deadline.component';
import { MatIconButton } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { TaskSharedActions } from '../../../root-store/meta/task-shared.actions';
import { Store } from '@ngrx/store';
import { TaskTitleComponent } from '../../../ui/task-title/task-title.component';
import { MatIcon } from '@angular/material/icon';
import { TaskListComponent } from '../task-list/task-list.component';
import { MatButton } from '@angular/material/button';
import { ProgressBarComponent } from '../../../ui/progress-bar/progress-bar.component';
import { InlineMarkdownComponent } from '../../../ui/inline-markdown/inline-markdown.component';
import { TaskAttachmentListComponent } from '../task-attachment/task-attachment-list/task-attachment-list.component';
import { selectTagFeatureState } from '../../tag/store/tag.reducer';
import { Tag, TagState } from '../../tag/tag.model';
import { Project } from '../../project/project.model';
import { INBOX_PROJECT } from '../../project/project.const';
import { selectUnarchivedVisibleProjects } from '../../project/store/project.selectors';
import { DialogSelectDateTimeComponent } from '../dialog-select-date-time/dialog-select-date-time.component';
import { LocaleDatePipe } from 'src/app/ui/pipes/locale-date.pipe';
import { LocalDateStrPipe } from 'src/app/ui/pipes/local-date-str.pipe';
import { MsToStringPipe } from '../../../ui/duration/ms-to-string.pipe';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { getDbDateStr, isDBDateStr } from '../../../util/get-db-date-str';
import { isDeadlineOverdue as isDeadlineOverdueFn } from '../util/is-deadline-overdue';
import { isMarkdownChecklist } from '../../markdown-checklist/is-markdown-checklist';
import { Log } from '../../../core/log';
import { isInputElement } from '../../../util/dom-element';
import { checkKeyCombo } from '../../../util/check-key-combo';
import { DateService } from '../../../core/date/date.service';

@Component({
  selector: 'dialog-select-reminder-time',
  standalone: true,
  imports: [MatDialogContent],
  template: `
    <mat-dialog-content
      class="todo-time-picker"
      tabindex="0"
      (keydown.enter)="save()"
      (keydown.escape)="close()"
    >
      <div class="time-picker-column">
        @for (hour of hours; track hour) {
          <button
            type="button"
            class="time-picker-option"
            [class.is-selected]="hour === selectedHour()"
            [attr.data-hour]="hour"
            (click)="selectHour(hour)"
          >
            {{ hour }}
          </button>
        }
      </div>
      <div class="time-picker-column">
        @for (minute of minutes; track minute) {
          <button
            type="button"
            class="time-picker-option"
            [class.is-selected]="minute === selectedMinute()"
            [attr.data-minute]="minute"
            (click)="selectMinute(minute)"
          >
            {{ minute }}
          </button>
        }
      </div>
    </mat-dialog-content>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 224px;
        max-width: calc(100vw - 32px);
        overflow: hidden;
        font-family:
          -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', Arial,
          sans-serif;
      }

      .todo-time-picker {
        position: relative;
        display: grid;
        grid-template-columns: 1fr 1fr;
        width: 224px;
        height: 252px;
        max-width: calc(100vw - 32px);
        padding: 0 !important;
        overflow: hidden !important;
        border: 1px solid #e3e5e8;
        background: #ffffff;
        box-shadow: 0 3px 12px rgba(0, 0, 0, 0.1);
        scrollbar-width: none;
      }

      .todo-time-picker::-webkit-scrollbar,
      .time-picker-column::-webkit-scrollbar {
        width: 0;
        height: 0;
      }

      .time-picker-column {
        height: 252px;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 75px 0;
        box-sizing: border-box;
        scrollbar-width: none;
      }

      .time-picker-column + .time-picker-column {
        border-left: 1px solid #e7e7e7;
      }

      .time-picker-option {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 36px;
        margin: 0;
        padding: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: #333333;
        font: inherit;
        font-size: 14px;
        cursor: pointer;
      }

      .time-picker-option:hover {
        background: #f3f8f8;
      }

      .time-picker-option.is-selected {
        background: #eff8f8;
        color: #00979a;
        font-weight: 700;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogSelectReminderTimeComponent implements AfterViewInit {
  private readonly _dialogRef =
    inject<MatDialogRef<DialogSelectReminderTimeComponent, string>>(MatDialogRef);
  private readonly _data = inject<{ time: string }>(MAT_DIALOG_DATA);
  private readonly _elementRef = inject(ElementRef<HTMLElement>);

  readonly hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
  readonly minutes = Array.from({ length: 60 }, (_, minute) =>
    String(minute).padStart(2, '0'),
  );
  readonly selectedHour = signal(this._data.time.split(':')[0] || '00');
  readonly selectedMinute = signal(this._data.time.split(':')[1] || '00');

  ngAfterViewInit(): void {
    window.setTimeout(() => this._scrollSelectedIntoView());
  }

  selectHour(hour: string): void {
    this.selectedHour.set(hour);
  }

  selectMinute(minute: string): void {
    this.selectedMinute.set(minute);
    this.save();
  }

  close(): void {
    this._dialogRef.close();
  }

  save(): void {
    this._dialogRef.close(`${this.selectedHour()}:${this.selectedMinute()}`);
  }

  private _scrollSelectedIntoView(): void {
    this._elementRef.nativeElement
      .querySelector('[data-hour="' + this.selectedHour() + '"]')
      ?.scrollIntoView({ block: 'center' });
    this._elementRef.nativeElement
      .querySelector('[data-minute="' + this.selectedMinute() + '"]')
      ?.scrollIntoView({ block: 'center' });
  }
}

type ScheduleDraft = Pick<TaskWithSubTasks, 'dueDay' | 'dueWithTime' | 'remindAt'>;

type WorkloadPresetId = 'normal' | 'medium' | 'hard';

const WORKLOAD_PRESETS: ReadonlyArray<{
  id: WorkloadPresetId;
  label: string;
  estimateMs: number;
}> = [
  { id: 'normal', label: '一般', estimateMs: 30 * 60 * 1000 },
  { id: 'medium', label: '中等难度', estimateMs: 60 * 60 * 1000 },
  { id: 'hard', label: '较高难度', estimateMs: 2 * 60 * 60 * 1000 },
];

@Component({
  selector: 'task-detail-panel',
  templateUrl: './task-detail-panel.component.html',
  styleUrls: ['./task-detail-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [expandAnimation, expandFadeInOnlyAnimation, fadeAnimation, swirlAnimation],
  imports: [
    TaskTitleComponent,
    TaskDetailItemComponent,
    MatIcon,
    MatIconButton,
    MatMenuModule,
    MatTooltip,
    TaskListComponent,
    MatButton,
    ProgressBarComponent,
    InlineMarkdownComponent,
    TaskAttachmentListComponent,
    LocaleDatePipe,
    LocalDateStrPipe,
    MsToStringPipe,
    TranslatePipe,
  ],
})
export class TaskDetailPanelComponent implements OnInit, AfterViewInit, OnDestroy {
  // Services
  attachmentService = inject(TaskAttachmentService);
  taskService = inject(TaskService);
  layoutService = inject(LayoutService);

  private _globalConfigService = inject(GlobalConfigService);
  private _taskRepeatCfgService = inject(TaskRepeatCfgService);
  private _matDialog = inject(MatDialog);
  private _store = inject(Store);
  private _translateService = inject(TranslateService);
  private _destroyRef = inject(DestroyRef);
  private _dateTimeFormatService = inject(DateTimeFormatService);
  private _dateService = inject(DateService);
  private _localeDatePipe = inject(LocaleDatePipe);

  // Inputs
  task = input.required<TaskWithSubTasks>();
  private readonly _scheduleDraft = signal<Partial<ScheduleDraft>>({});
  readonly detailTask = computed(() => ({ ...this.task(), ...this._scheduleDraft() }));
  isOver = input<boolean>(false);
  isDialogMode = input<boolean>(false);

  // View children
  itemEls = viewChildren(TaskDetailItemComponent);
  attachmentPanelElRef = viewChild<TaskDetailItemComponent>('attachmentPanelElRef');
  subTaskInputEl = viewChild<ElementRef<HTMLInputElement>>('subTaskInput');

  // Constants
  IS_TOUCH_PRIMARY = IS_TOUCH_PRIMARY;
  ShowSubTasksMode = HideSubTasksMode;
  T = T;
  readonly workloadPresets = WORKLOAD_PRESETS;

  // Panel state signals grouped together
  panelState = {
    selectedItemIndex: signal(0),
    isFocusNotes: signal(false),
    isDragOver: signal(false),
    isExpandedAttachmentPanel: signal(!IS_MOBILE),
  };

  // Observable conversions
  private _task$ = toObservable(this.task);
  tagState = toSignal(this._store.select(selectTagFeatureState), {
    initialValue: { ids: [], entities: {} } as TagState,
  });
  categoryTags = computed(() =>
    (this.tagState().ids as string[])
      .map((id) => this.tagState().entities[id])
      .filter((tag): tag is Tag => !!tag),
  );

  visibleProjects = toSignal(this._store.select(selectUnarchivedVisibleProjects), {
    initialValue: [] as Project[],
  });
  currentProject = computed<Project | null>(() => {
    const projectId = this.task().projectId;
    return this.visibleProjects().find((project) => project.id === projectId) || null;
  });
  currentProjectColor = computed(
    () => this.currentProject()?.theme?.primary || '#11a8aa',
  );
  isShowCategoryDropdown = computed(() => this.visibleProjects().length > 2);
  categoryChipProjects = computed(() => {
    const projects = this.visibleProjects();
    if (projects.length <= 2) {
      return projects;
    }
    const current = this.currentProject();
    return current ? [current] : projects.slice(0, 2);
  });

  @HostListener('keydown', ['$event'])
  onKeydown(ev: KeyboardEvent): void {
    // Skip handling inside input elements
    const target = ev.target as HTMLElement;
    if (isInputElement(target)) return;

    const cfg = this._globalConfigService.cfg();
    if (!cfg) throw new Error('No config service available');

    const keys = cfg.keyboard;
    if (checkKeyCombo(ev, keys.taskToggleDetailPanelOpen)) this.collapseParent();
  }

  // Parent task data
  parentTaskData = toSignal(
    this._task$.pipe(
      map((task) => task.parentId),
      distinctUntilChanged(),
      switchMap((parentId) =>
        parentId ? this.taskService.getByIdWithSubTaskData$(parentId) : of(null),
      ),
    ),
    { initialValue: null },
  );

  // Repeat config label
  private _repeatCfg$ = this._task$.pipe(
    map((task) => task.repeatCfgId),
    distinctUntilChanged(),
    switchMap((repeatCfgId) =>
      repeatCfgId
        ? this._taskRepeatCfgService.getTaskRepeatCfgByIdAllowUndefined$(repeatCfgId)
        : of(null),
    ),
  );

  repeatCfgLabel = toSignal(
    this._repeatCfg$.pipe(
      map((repeatCfg) => {
        if (!repeatCfg) {
          return null;
        }
        const [key, params] = getTaskRepeatInfoText(
          repeatCfg,
          this._dateTimeFormatService.currentLocale(),
          this._dateTimeFormatService,
        );
        return this._translateService.instant(key, params);
      }),
    ),
    { initialValue: null },
  );

  // Default task notes computed signal
  defaultTaskNotes = computed(() => {
    const tasks = this._globalConfigService.tasks();
    return tasks?.notesTemplate || '';
  });

  // Local attachments computed signal
  localAttachments = computed(() => {
    return this.task().attachments || [];
  });

  // Panel expansion computed signals
  isExpandedNotesPanel = computed(() => {
    const task = this.task();
    return IS_MOBILE
      ? this.isMarkdownChecklist()
      : !!task.notes || (!task.issueId && !task.attachments?.length);
  });

  // Task-based computed signals
  isMarkdownChecklist = computed(() => {
    const notes = this.task().notes;
    return isMarkdownChecklist(notes || '');
  });

  isPlannedForTodayDay = computed(() => {
    const task = this.detailTask();
    return !!task.dueDay && task.dueDay === getDbDateStr();
  });

  isPlannedForTomorrowDay = computed(() => {
    const task = this.detailTask();
    return (
      !!task.dueDay &&
      task.dueDay === getDbDateStr(this._dateService.getLogicalTomorrowMs())
    );
  });

  isPlannedForCustomDate = computed(() => {
    const task = this.detailTask();
    return !!(
      task.dueWithTime ||
      (task.dueDay && !this.isPlannedForTodayDay() && !this.isPlannedForTomorrowDay())
    );
  });

  customDateChipLabel = computed(() => {
    const task = this.detailTask();
    if (task.dueWithTime) {
      return this._localeDatePipe.transform(task.dueWithTime, 'shortDate');
    }
    if (task.dueDay && this.isPlannedForCustomDate()) {
      return this._localeDatePipe.transform(task.dueDay, 'shortDate');
    }
    return '选择日期';
  });

  isShowAddToToday = computed(() => {
    const task = this.detailTask();
    return this.isOverdue() && task.dueDay !== getDbDateStr();
  });

  progress = computed(() => {
    const task = this.task();
    return (task && task.timeEstimate && (task.timeSpent / task.timeEstimate) * 100) || 0;
  });

  isOverdue = computed(() => {
    const t = this.detailTask();
    return !!(
      !t.isDone &&
      ((t.dueWithTime && t.dueWithTime < Date.now()) ||
        (t.dueDay &&
          isDBDateStr(t.dueDay) &&
          t.dueDay !== getDbDateStr() &&
          t.dueDay < getDbDateStr()))
    );
  });

  // Template helper computed signals
  isShowSubTasksPanel = computed(() => {
    const task = this.task();
    return task && !task.parentId;
  });

  isSubTaskPanelExpandedInitially = computed(() => {
    return this.isDialogMode();
  });

  showTimeEstimate = computed(() => !this.task().subTasks?.length);

  activeWorkloadPresetId = computed<WorkloadPresetId | null>(() => {
    const timeEstimate = this.task().timeEstimate || 0;
    return (
      WORKLOAD_PRESETS.find((preset) => preset.estimateMs === timeEstimate)?.id || null
    );
  });

  hasAttachments = computed(() => this.localAttachments().length > 0);

  totalAttachments = computed(() => this.localAttachments().length);

  showScheduleIcon = computed(() => {
    const task = this.detailTask();
    if (task.dueDay) return 'today';
    if (task.dueWithTime && !task.remindAt) return 'schedule';
    return 'alarm';
  });

  scheduleLabelKey = computed(() => {
    const task = this.detailTask();
    return task.dueWithTime || task.dueDay
      ? this.T.F.TASK.ADDITIONAL_INFO.DUE
      : this.T.F.TASK.ADDITIONAL_INFO.SCHEDULE_TASK;
  });

  isDeadlineOverdue = computed(() => isDeadlineOverdueFn(this.task(), getDbDateStr()));

  deadlineLabelKey = computed(() => {
    const t = this.task();
    if (t.deadlineWithTime || t.deadlineDay) {
      return this.isDeadlineOverdue()
        ? this.T.F.TASK.ADDITIONAL_INFO.DEADLINE_OVERDUE
        : this.T.F.TASK.ADDITIONAL_INFO.DEADLINE_DUE_BY;
    }
    return this.T.F.TASK.ADDITIONAL_INFO.DEADLINE;
  });

  // EFFECTS
  // -------
  private _focusOnTaskIdChange = this._task$
    .pipe(
      map((task) => task.id),
      distinctUntilChanged(),
      skip(1), // Skip initial emission
      takeUntilDestroyed(this._destroyRef),
    )
    .subscribe(() => {
      this._scheduleDraft.set({});
      // Only auto-focus panel content when focus is already inside the panel,
      // to avoid stealing focus from the main task list during navigation (#6578)
      if (document.activeElement?.closest('task-detail-panel')) {
        this._focusFirst();
      }
    });
  // -------

  private _focusTimeout?: number;
  private _dragEnterTarget?: HTMLElement;

  @HostListener('dragenter', ['$event']) onDragEnter(ev: DragEvent): void {
    this._dragEnterTarget = ev.target as HTMLElement;
    ev.preventDefault();
    ev.stopPropagation();
    this.panelState.isDragOver.set(true);
  }

  @HostListener('dragleave', ['$event']) onDragLeave(ev: DragEvent): void {
    if (this._dragEnterTarget === (ev.target as HTMLElement)) {
      ev.preventDefault();
      ev.stopPropagation();
      this.panelState.isDragOver.set(false);
    }
  }

  @HostListener('drop', ['$event']) onDrop(ev: DragEvent): void {
    this.attachmentService.createFromDrop(ev, this.task().id);
    ev.stopPropagation();
    this.panelState.isDragOver.set(false);
  }

  @HostListener('window:popstate') onBack(): void {
    this.collapseParent();
  }

  ngOnInit(): void {
    window.history.pushState({ [HISTORY_STATE.TASK_DETAIL_PANEL]: true }, '');
  }

  ngAfterViewInit(): void {
    this.taskService.taskDetailPanelTargetPanel$
      .pipe(takeUntilDestroyed(this._destroyRef), delay(50))
      .subscribe((v) => {
        if (this.taskService.selectedTaskId()) {
          if (v === TaskDetailTargetPanel.Attachments) {
            const attachmentPanelElRef = this.attachmentPanelElRef();
            if (!attachmentPanelElRef) {
              devError('this.attachmentPanelElRef not ready');
              this._focusFirst();
            } else {
              this.focusItem(attachmentPanelElRef);
            }
          } else {
            this._focusFirst();
          }
        }
      });
    Log.verbose('Task Detail Panel', this.task());
  }

  ngOnDestroy(): void {
    this._flushScheduleDraft();
    if (window.history.state?.[HISTORY_STATE.TASK_DETAIL_PANEL]) {
      window.history.back();
    }
    window.clearTimeout(this._focusTimeout);
  }

  changeTaskNotes($event: string): void {
    const defaultNotes = this.defaultTaskNotes();
    if (!defaultNotes || !$event || $event.trim() !== defaultNotes.trim()) {
      this.taskService.update(this.task().id, { notes: $event });
    }
  }

  changeTaskNotesFromInput(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value;
    this.changeTaskNotes(value);
  }

  submitDescriptionInput(ev: Event): void {
    ev.preventDefault();
    (ev.target as HTMLInputElement).blur();
  }

  estimateTime(): void {
    this._matDialog.open(DialogTimeEstimateComponent, {
      data: { task: this.task() },
    });
  }

  setWorkloadPreset(preset: (typeof WORKLOAD_PRESETS)[number], ev?: Event): void {
    ev?.stopPropagation();
    this.taskService.update(this.task().id, { timeEstimate: preset.estimateMs });
  }

  scheduleTask(): void {
    this._matDialog
      .open(DialogScheduleTaskComponent, {
        autoFocus: false,
        restoreFocus: true,
        data: { task: this.detailTask(), isSelectDueOnly: true },
      })
      .afterClosed()
      .subscribe((result?: { date: Date | null }) => {
        if (!result?.date) {
          return;
        }
        this._stageScheduleDraft({
          dueDay: getDbDateStr(result.date),
          dueWithTime: undefined,
          remindAt: undefined,
        });
      });
  }

  openReminderTimeDialog(): void {
    const task = this.detailTask();
    const sourceTime = task.remindAt || task.dueWithTime || Date.now();
    const sourceDate = new Date(sourceTime);
    const time = `${String(sourceDate.getHours()).padStart(2, '0')}:${String(
      sourceDate.getMinutes(),
    ).padStart(2, '0')}`;

    this._matDialog
      .open(DialogSelectReminderTimeComponent, {
        autoFocus: false,
        restoreFocus: true,
        data: { time },
      })
      .afterClosed()
      .subscribe((selectedTime?: string) => {
        if (!selectedTime) {
          return;
        }

        const [hours, minutes] = selectedTime.split(':').map(Number);
        const reminderDate = task.dueWithTime
          ? new Date(task.dueWithTime)
          : task.dueDay
            ? new Date(`${task.dueDay}T00:00:00`)
            : new Date();
        reminderDate.setHours(hours, minutes, 0, 0);

        this._stageScheduleDraft({
          remindAt: reminderDate.getTime(),
        });
      });
  }

  openDeadlineDialog(): void {
    this._matDialog.open(DialogDeadlineComponent, {
      autoFocus: false,
      restoreFocus: true,
      data: { task: this.task() },
    });
  }

  unscheduleTask(ev: Event): void {
    ev.stopPropagation();
    this._store.dispatch(TaskSharedActions.unscheduleTask({ id: this.task().id }));
  }

  addToMyDay(): void {
    const task = this.task();
    this._store.dispatch(
      TaskSharedActions.planTasksForToday({
        taskIds: [task.id],
        parentTaskMap: { [task.id]: task.parentId },
      }),
    );
  }

  planForToday(): void {
    this._stageScheduleDraft({
      dueDay: getDbDateStr(),
      dueWithTime: undefined,
      remindAt: undefined,
    });
  }

  planForTomorrow(): void {
    const tomorrow = getDbDateStr(this._dateService.getLogicalTomorrowMs());
    this._stageScheduleDraft({
      dueDay: tomorrow,
      dueWithTime: undefined,
      remindAt: undefined,
    });
  }

  clearDateToInbox(): void {
    this._stageScheduleDraft({
      dueDay: undefined,
      dueWithTime: undefined,
      remindAt: undefined,
    });
  }

  private _stageScheduleDraft(patch: Partial<ScheduleDraft>): void {
    this._scheduleDraft.set({
      ...this._scheduleDraft(),
      ...patch,
    });
  }

  private _flushScheduleDraft(): void {
    const patch = this._scheduleDraft();
    if (!Object.keys(patch).length) {
      return;
    }
    const task = this.task();
    this.taskService.update(task.id, patch);

    const targetProjectId = this._getTargetProjectIdForDatedInboxTask(task, patch);
    if (targetProjectId) {
      this.taskService.moveToProject(task, targetProjectId);
    }

    this._scheduleDraft.set({});
  }

  private _getTargetProjectIdForDatedInboxTask(
    task: TaskWithSubTasks,
    patch: Partial<ScheduleDraft>,
  ): string | null {
    if (task.parentId || task.projectId !== INBOX_PROJECT.id) {
      return null;
    }

    const isDated = !!patch.dueDay || !!patch.dueWithTime;
    if (!isDated) {
      return null;
    }

    const projects = this.visibleProjects();
    const defaultProjectId = this._globalConfigService.cfg()?.tasks?.defaultProjectId;
    const targetProject =
      projects.find((project) => project.id === defaultProjectId) || projects[0];

    return targetProject?.id || null;
  }

  removeDeadline(ev: Event): void {
    ev.stopPropagation();
    this._store.dispatch(TaskSharedActions.removeDeadline({ taskId: this.task().id }));
  }

  toggleDone(): void {
    const task = this.task();
    if (task.isDone) {
      this.taskService.setUnDone(task.id);
    } else {
      this.taskService.setDone(task.id);
    }
  }

  toggleCategory(tagId: string): void {
    const task = this.task();
    const tagIds = task.tagIds || [];
    this.taskService.updateTags(
      task,
      tagIds.includes(tagId)
        ? tagIds.filter((currentTagId) => currentTagId !== tagId)
        : [...tagIds, tagId],
    );
  }

  moveToProject(projectId: string): void {
    const task = this.task();
    if (!task.parentId && task.projectId !== projectId) {
      this.taskService.moveToProject(task, projectId);
    }
  }

  editTaskRepeatCfg(): void {
    this._matDialog.open(DialogEditTaskRepeatCfgComponent, {
      restoreFocus: true,
      data: {
        task: this.task(),
        targetDate: this.task().dueDay || getDbDateStr(new Date(this.task().created)),
      },
    });
  }

  async addAttachment(fileInput?: HTMLInputElement): Promise<void> {
    if (IS_ELECTRON) {
      await this.addLocalFileAttachment(fileInput);
      return;
    }

    await this.addLocalFileAttachment(fileInput);
  }

  async addLocalFileAttachment(fileInput?: HTMLInputElement): Promise<void> {
    if (IS_ELECTRON) {
      const paths = await window.ea.showOpenDialog({
        properties: ['openFile'],
        title: '选择附件',
      });
      const path = paths?.[0];
      if (path) {
        this.attachmentService.addAttachment(this.task().id, {
          id: null,
          type: 'FILE',
          path,
          title: path.split(/[\\/]/).pop() || path,
          icon: 'insert_drive_file',
        });
      }
      return;
    }

    fileInput?.click();
  }

  onLocalFileSelected(ev: Event): void {
    const inputEl = ev.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) {
      return;
    }
    const isImage = file.type.startsWith('image/');
    this.attachmentService.addAttachment(this.task().id, {
      id: null,
      type: isImage ? 'IMG' : 'FILE',
      path: URL.createObjectURL(file),
      title: file.name,
      icon: isImage ? 'image' : 'insert_drive_file',
    });
    inputEl.value = '';
  }

  addSubTask(): void {
    this.focusSubTaskInput();
  }

  focusSubTaskInput(): void {
    window.setTimeout(() => {
      const inputEl = this.subTaskInputEl()?.nativeElement;
      inputEl?.focus();
    });
  }

  deleteTask(): void {
    const task = this.task();
    this.collapseParent();
    this.taskService.remove(task);
  }

  duplicateTask(): void {
    const task = this.task();
    this.taskService.add(`${task.title} (copy)`, false, {
      isDone: false,
      projectId: task.projectId || undefined,
      tagIds: task.tagIds || [],
      notes: task.notes || undefined,
      dueDay: task.dueDay,
      dueWithTime: task.dueWithTime,
      timeEstimate: task.timeEstimate,
    });
  }

  addSubTaskFromInput(inputEl: HTMLInputElement, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();

    const title = inputEl.value.trim();
    if (!title) {
      return;
    }

    this.taskService.addSubTaskTo(this.task().id, { title }, { isSkipFocus: true });
    inputEl.value = '';
    this.focusSubTaskInput();
  }

  collapseParent(): void {
    this._flushScheduleDraft();
    if (!this.isDialogMode()) {
      this.taskService.setSelectedId(null);
      // NOTE: we delay for a frame to avoid problems with the global task keyboard shortcut handler
      window.setTimeout(() => {
        this.taskService.focusTaskIfPossible(this.task().id);
      });
    }
  }

  editCompleted(): void {
    const dialogRef = this._matDialog.open(DialogSelectDateTimeComponent, {
      data: {
        dateTime: this.task().doneOn,
      },
    });

    dialogRef.afterClosed().subscribe((doneOn) => {
      if (typeof doneOn === 'number') {
        this.taskService.update(this.task().id, { doneOn });
      }
    });
  }

  editCreated(): void {
    const dialogRef = this._matDialog.open(DialogSelectDateTimeComponent, {
      data: {
        dateTime: this.task().created,
      },
    });

    dialogRef.afterClosed().subscribe((created) => {
      if (typeof created === 'number') {
        this.taskService.update(this.task().id, { created });
      }
    });
  }

  onItemKeyPress(ev: KeyboardEvent): void {
    const itemEls = this.itemEls();
    if (!itemEls) {
      throw new Error();
    }

    const currentIndex = this.panelState.selectedItemIndex();
    if (ev.key === 'ArrowUp' && currentIndex > 0) {
      this.panelState.selectedItemIndex.set(currentIndex - 1);
      itemEls[currentIndex - 1].focusEl();
    } else if (ev.key === 'ArrowDown' && itemEls.length > currentIndex + 1) {
      this.panelState.selectedItemIndex.set(currentIndex + 1);
      itemEls[currentIndex + 1].focusEl();
    }
  }

  focusItem(cmpInstance: TaskDetailItemComponent, timeoutDuration: number = 150): void {
    window.clearTimeout(this._focusTimeout);
    this._focusTimeout = window.setTimeout(() => {
      const itemEls = this.itemEls();
      if (!itemEls) {
        throw new Error();
      }

      const i = itemEls.findIndex((el) => el === cmpInstance);
      if (i === -1) {
        this.focusItem(cmpInstance);
      } else {
        this.panelState.selectedItemIndex.set(i);
        cmpInstance.elementRef.nativeElement.focus();
      }
    }, timeoutDuration);
  }

  updateTaskTitleIfChanged(isChanged: boolean, newTitle: string): void {
    if (isChanged) {
      this.taskService.update(this.task().id, { title: newTitle });
    }
  }

  updateSubTaskTitleIfChanged(
    subTaskId: string,
    isChanged: boolean,
    newTitle: string,
  ): void {
    if (isChanged) {
      this.taskService.update(subTaskId, { title: newTitle });
    }
  }

  toggleSubTaskDone(subTask: TaskWithSubTasks, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    if (subTask.isDone) {
      this.taskService.setUnDone(subTask.id);
    } else {
      this.taskService.setDone(subTask.id);
    }
  }

  deleteSubTask(subTask: TaskWithSubTasks, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    this.taskService.remove(subTask);
    this.focusSubTaskInput();
  }

  private _focusFirst(): void {
    this._focusTimeout = window.setTimeout(() => {
      const itemEls = this.itemEls();
      if (!itemEls) {
        throw new Error('No items found');
      }
      if (itemEls.length && itemEls[0]) {
        this.focusItem(itemEls[0], 0);
      }
    }, 150);
  }
}
