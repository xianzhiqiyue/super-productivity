import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
} from '@angular/material/dialog';
import { Task, TaskCopy, TaskReminderOptionId } from '../../tasks/task.model';
import { T } from 'src/app/t.const';
import { Store } from '@ngrx/store';
import { PlannerActions } from '../store/planner.actions';
import { getDbDateStr } from '../../../util/get-db-date-str';
import { LocaleDatePipe } from 'src/app/ui/pipes/locale-date.pipe';
import { SnackService } from '../../../core/snack/snack.service';
import { fadeAnimation } from '../../../ui/animations/fade.ani';
import { dateStrToUtcDate } from '../../../util/date-str-to-utc-date';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Log } from '../../../core/log';
import { GlobalConfigService } from '../../config/global-config.service';
import { DateService } from '../../../core/date/date.service';
import {
  ChineseCalendarMeta,
  getChineseCalendarMeta,
} from '../../../util/chinese-calendar-meta';

interface CalendarCell {
  date: Date;
  day: number;
  meta: ChineseCalendarMeta;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
}

type CalendarViewMode = 'month' | 'year';

@Component({
  selector: 'dialog-schedule-task',
  imports: [TranslatePipe, MatDialogContent],
  templateUrl: './dialog-schedule-task.component.html',
  styleUrl: './dialog-schedule-task.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeAnimation],
})
export class DialogScheduleTaskComponent {
  data = inject<{
    task?: Task;
    targetDay?: string;
    targetTime?: string;
    isSelectDueOnly?: boolean;
  }>(MAT_DIALOG_DATA);
  private _matDialogRef = inject<MatDialogRef<DialogScheduleTaskComponent>>(MatDialogRef);
  private _cd = inject(ChangeDetectorRef);
  private _store = inject(Store);
  private _snackService = inject(SnackService);
  private _datePipe = inject(LocaleDatePipe);
  private _translateService = inject(TranslateService);
  private _globalConfigService = inject(GlobalConfigService);
  private _dateService = inject(DateService);

  readonly isConfigReady = computed(
    () => this._globalConfigService.localization() !== undefined,
  );

  T: typeof T = T;
  readonly weekDayLabels = ['一', '二', '三', '四', '五', '六', '日'];
  readonly calendarViewDate = signal(new Date());
  readonly calendarViewMode = signal<CalendarViewMode>('month');

  task: TaskCopy | undefined = this.data.task;

  selectedDate: Date | string | null = null;
  selectedTime: string | null = null;

  plannedDayForTask: string | null = null;
  isInitValOnTimeFocus: boolean = true;

  isShowEnterMsg = false;
  todayStr = this._dateService.todayStr();
  readonly calendarTitle = computed(() => {
    const viewDate = this.calendarViewDate();
    if (this.calendarViewMode() === 'year') {
      return `${viewDate.getFullYear()}年`;
    }
    return `${viewDate.getFullYear()}年${viewDate.getMonth() + 1}月`;
  });
  readonly monthCells = computed(() =>
    Array.from({ length: 12 }, (_, index) => {
      const viewDate = this.calendarViewDate();
      return {
        index,
        label: `${index + 1}月`,
        isCurrent: index === viewDate.getMonth(),
      };
    }),
  );
  readonly calendarCells = computed<CalendarCell[]>(() => {
    const viewDate = this.calendarViewDate();
    const firstOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const mondayStartOffset = (firstOfMonth.getDay() + 6) % 7;
    const gridStart = new Date(firstOfMonth);
    gridStart.setDate(firstOfMonth.getDate() - mondayStartOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      return {
        date,
        day: date.getDate(),
        meta: getChineseCalendarMeta(date),
        isCurrentMonth: date.getMonth() === viewDate.getMonth(),
        isToday: this._isSameDay(date, new Date()),
        isSelected: this.selectedDate
          ? this._isSameDay(date, new Date(this.selectedDate))
          : false,
      };
    });
  });

  async ngAfterViewInit(): Promise<void> {
    if (this.data.task) {
      this.plannedDayForTask = this.data.task.dueDay || null;
      this.selectedDate = this.plannedDayForTask
        ? dateStrToUtcDate(this.plannedDayForTask)
        : this.data.task.dueWithTime
          ? new Date(this.data.task.dueWithTime)
          : null;
    }

    if (this.data.targetDay) {
      this.selectedDate = dateStrToUtcDate(this.data.targetDay);
    }

    this.selectedTime = null;
    this.calendarViewDate.set(new Date(this.selectedDate || new Date()));
    this._cd.detectChanges();
  }

  close(
    result:
      | boolean
      | {
          date: Date | null;
          time: string | null;
          remindOption: TaskReminderOptionId | null;
        } = false,
  ): void {
    this._matDialogRef.close(result);
  }

  dateSelected(newDate: Date): void {
    setTimeout(async () => {
      this.selectedDate = new Date(newDate);
      this.selectedTime = null;
      this.calendarViewDate.set(new Date(newDate));
      await this.submit();
    });
  }

  quickAccessBtnClick(itemOrEvent: number | Event, maybeItem?: number): void {
    const item = typeof itemOrEvent === 'number' ? itemOrEvent : maybeItem;
    const selectedDate = new Date();
    selectedDate.setMinutes(0, 0, 0);

    if (item && item > 1) {
      selectedDate.setDate(selectedDate.getDate() + item - 1);
    }

    this.selectedDate = selectedDate;
    this.selectedTime = null;
    this.calendarViewDate.set(new Date(selectedDate));
  }

  selectCalendarCell(cell: CalendarCell): void {
    this.dateSelected(cell.date);
  }

  showPreviousMonth(): void {
    if (this.calendarViewMode() === 'year') {
      this.calendarViewDate.update(
        (date) => new Date(date.getFullYear() - 1, date.getMonth(), 1),
      );
      return;
    }
    this.calendarViewDate.update(
      (date) => new Date(date.getFullYear(), date.getMonth() - 1, 1),
    );
  }

  showNextMonth(): void {
    if (this.calendarViewMode() === 'year') {
      this.calendarViewDate.update(
        (date) => new Date(date.getFullYear() + 1, date.getMonth(), 1),
      );
      return;
    }
    this.calendarViewDate.update(
      (date) => new Date(date.getFullYear(), date.getMonth() + 1, 1),
    );
  }

  toggleYearSelector(): void {
    this.calendarViewMode.update((mode) => (mode === 'month' ? 'year' : 'month'));
  }

  selectMonth(monthIndex: number): void {
    this.calendarViewDate.update((date) => new Date(date.getFullYear(), monthIndex, 1));
    this.calendarViewMode.set('month');
  }

  async submit(): Promise<void> {
    if (!this.selectedDate) {
      Log.err('no selected date');
      return;
    }

    if (this.data.isSelectDueOnly) {
      this.close({
        date: this.selectedDate as Date,
        time: null,
        remindOption: null,
      });
      return;
    }

    const newDayDate = new Date(this.selectedDate);
    const newDay = getDbDateStr(newDayDate);

    if (
      this.data.task &&
      this.data.task.dueDay === newDay &&
      !this.data.task.dueWithTime
    ) {
      const formattedDate =
        newDay == this._dateService.todayStr()
          ? this._translateService.instant(T.G.TODAY_TAG_TITLE)
          : (this._datePipe.transform(newDay, 'shortDate') as string);
      this._snackService.open({
        type: 'CUSTOM',
        ico: 'info',
        msg: T.F.PLANNER.S.TASK_ALREADY_PLANNED,
        translateParams: { date: formattedDate },
      });
    } else {
      await this._planForDay(newDay);
    }

    this.close(true);
  }

  private async _planForDay(newDay: string): Promise<void> {
    if (!this.data.task) {
      return;
    }

    this._store.dispatch(
      PlannerActions.planTaskForDay({
        task: this.data.task,
        day: newDay,
        isShowSnack: true,
      }),
    );
  }

  private _isSameDay(dateA: Date, dateB: Date): boolean {
    return (
      dateA.getFullYear() === dateB.getFullYear() &&
      dateA.getMonth() === dateB.getMonth() &&
      dateA.getDate() === dateB.getDate()
    );
  }
}
