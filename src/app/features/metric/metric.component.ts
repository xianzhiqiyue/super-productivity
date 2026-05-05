import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { MetricService } from './metric.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { fadeAnimation } from '../../ui/animations/fade.ani';
import { T } from '../../t.const';
import { ProjectMetricsService } from './project-metrics.service';
import { AllTasksMetricsService } from './all-tasks-metrics.service';
import { WorkContextService } from '../work-context/work-context.service';
import { WorkContextType } from '../work-context/work-context.model';
import { LazyChartComponent } from './lazy-chart/lazy-chart.component';
import { DecimalPipe } from '@angular/common';
import { MsToStringPipe } from '../../ui/duration/ms-to-string.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { ActivityHeatmapComponent } from './activity-heatmap/activity-heatmap.component';
import { ShareButtonComponent } from '../../core/share/share-button/share-button.component';
import { ShareFormatter } from '../../core/share/share-formatter';
import { SharePayload } from '../../core/share/share.model';
import { map } from 'rxjs/operators';
import { calculateSustainabilityScore } from './metric-scoring.util';
import { TODAY_TAG } from '../tag/tag.const';
import { MatIcon } from '@angular/material/icon';
import { WorklogService } from '../worklog/worklog.service';
import { Worklog, WorklogDay } from '../worklog/worklog.model';
import { getDbDateStr } from '../../util/get-db-date-str';
import { SimpleMetrics } from './metric.model';
import { DateAdapter } from '@angular/material/core';

type ReviewTab = 'summary' | 'time' | 'weekly';

interface DailyReviewMetric {
  dateStr: string;
  timeSpent: number;
  taskCount: number;
}

interface WeeklyReviewSummary {
  rangeLabel: string;
  totalTime: number;
  totalTasks: number;
  activeDays: number;
  avgTimePerActiveDay: number;
  bestDay: DailyReviewMetric | null;
  days: DailyReviewMetric[];
}

interface TimeReviewSummary {
  totalTime: number;
  estimatedTime: number;
  breakTime: number;
  breakCount: number;
  daysWorked: number;
  completedTasks: number;
  allTasks: number;
  avgTimePerDay: number;
  avgTimePerTask: number;
  estimateRatio: number | null;
}

@Component({
  selector: 'metric',
  templateUrl: './metric.component.html',
  styleUrls: ['./metric.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [fadeAnimation],
  imports: [
    LazyChartComponent,
    DecimalPipe,
    MsToStringPipe,
    TranslatePipe,
    ActivityHeatmapComponent,
    ShareButtonComponent,
    MatIcon,
  ],
})
export class MetricComponent {
  workContextService = inject(WorkContextService);
  metricService = inject(MetricService);
  worklogService = inject(WorklogService);
  projectMetricsService = inject(ProjectMetricsService);
  allTasksMetricsService = inject(AllTasksMetricsService);
  private readonly _dateAdapter = inject(DateAdapter);

  T: typeof T = T;

  activeWorkContext = toSignal(this.workContextService.activeWorkContext$);
  activeReviewTab = signal<ReviewTab>('summary');
  worklog = toSignal(this.worklogService.worklog$, { initialValue: null });

  /**
   * Determine which metrics service to use based on the active work context.
   * - For TODAY_TAG: use AllTasksMetricsService (shows all tasks)
   * - For other contexts: use ProjectMetricsService (project/tag specific)
   */
  private _isShowingAllTasks = computed(() => {
    const context = this.activeWorkContext();
    return context?.type === WorkContextType.TAG && context.id === TODAY_TAG.id;
  });

  /**
   * Dynamic title that changes based on context
   */
  metricsTitle = computed(() => {
    return this._isShowingAllTasks() ? this.T.PM.ALL_TASKS_TITLE : this.T.PM.TITLE;
  });

  simpleClickCounterData = toSignal(this.metricService.getSimpleClickCounterMetrics$());

  simpleCounterStopWatchData = toSignal(
    this.metricService.getSimpleCounterStopwatchMetrics$(),
  );

  focusSessionData = toSignal(this.metricService.getFocusSessionMetrics$());

  productivityBreakdownChartData = toSignal<ChartData<
    'line',
    (number | null)[],
    string
  > | null>(
    this.metricService.getProductivityBreakdown$().pipe(
      map((breakdown) => {
        if (!breakdown.length) {
          return null;
        }

        const labels = breakdown.map((item) => item.day);
        const productivityScores = breakdown.map((item) =>
          item.score != null ? item.score : null,
        );
        const sustainabilityScores = breakdown.map((item) =>
          item.energyCheckin != null
            ? calculateSustainabilityScore(
                item.focusedMinutes,
                item.totalWorkMinutes,
                600,
                item.energyCheckin,
              )
            : null,
        );

        const hasData =
          productivityScores.some((score) => score != null) ||
          sustainabilityScores.some((score) => score != null);

        if (!hasData) {
          return null;
        }

        return {
          labels,
          datasets: [
            {
              label: 'Productivity Score',
              data: productivityScores,
              borderColor: 'rgb(75, 192, 192)',
              backgroundColor: 'rgba(75, 192, 192, 0.2)',
              tension: 0.1,
            },
            {
              label: 'Sustainability Score',
              data: sustainabilityScores,
              borderColor: 'rgb(153, 102, 255)',
              backgroundColor: 'rgba(153, 102, 255, 0.2)',
              tension: 0.1,
            },
          ],
        } as ChartData<'line', (number | null)[], string>;
      }),
    ),
    { initialValue: null },
  );

  lineChartOptions: ChartConfiguration<
    'line',
    (number | undefined)[],
    string
  >['options'] = {
    responsive: true,
    scales: {
      y: {
        ticks: {
          precision: 0,
        },
      },
    },
  };
  lineChartType: ChartType = 'line';

  /**
   * Simple metrics signal that switches between AllTasksMetricsService and ProjectMetricsService
   * based on the current context
   */
  simpleMetrics = computed(() => {
    return this._isShowingAllTasks()
      ? this.allTasksMetricsService.simpleMetrics()
      : this.projectMetricsService.simpleMetrics();
  });

  timeReviewSummary = computed<TimeReviewSummary>(() => {
    const sm = this.simpleMetrics();
    return this._buildTimeReviewSummary(sm);
  });

  recentDailyMetrics = computed<DailyReviewMetric[]>(() => {
    return this._getDailyMetrics(this.worklog()).slice(-8);
  });

  weeklyReviewSummary = computed<WeeklyReviewSummary>(() => {
    const days = this._getDailyMetrics(this.worklog());
    const now = new Date();
    const weekStart = this._getWeekStart(now);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const startStr = getDbDateStr(weekStart);
    const endStr = getDbDateStr(weekEnd);
    const weekDays = days.filter(
      (day) => day.dateStr >= startStr && day.dateStr <= endStr,
    );
    const totalTime = weekDays.reduce((acc, day) => acc + day.timeSpent, 0);
    const totalTasks = weekDays.reduce((acc, day) => acc + day.taskCount, 0);
    const activeDays = weekDays.filter(
      (day) => day.timeSpent > 0 || day.taskCount > 0,
    ).length;
    const bestDay = weekDays.reduce<DailyReviewMetric | null>((best, day) => {
      if (!best || day.timeSpent > best.timeSpent) {
        return day;
      }
      return best;
    }, null);

    return {
      rangeLabel: `${startStr} - ${endStr}`,
      totalTime,
      totalTasks,
      activeDays,
      avgTimePerActiveDay: activeDays > 0 ? totalTime / activeDays : 0,
      bestDay,
      days: this._fillWeekDays(weekStart, weekDays),
    };
  });

  selectReviewTab(tab: ReviewTab): void {
    this.activeReviewTab.set(tab);
  }

  trackDailyMetric(_index: number, day: DailyReviewMetric): string {
    return day.dateStr;
  }

  formatPercent(value: number | null): string {
    if (value === null || !Number.isFinite(value)) {
      return '暂无';
    }
    return `${Math.round(value)}%`;
  }

  private _buildTimeReviewSummary(sm: SimpleMetrics | undefined): TimeReviewSummary {
    if (!sm) {
      return {
        totalTime: 0,
        estimatedTime: 0,
        breakTime: 0,
        breakCount: 0,
        daysWorked: 0,
        completedTasks: 0,
        allTasks: 0,
        avgTimePerDay: 0,
        avgTimePerTask: 0,
        estimateRatio: null,
      };
    }

    return {
      totalTime: this._safeNumber(sm.timeSpent),
      estimatedTime: this._safeNumber(sm.timeEstimate),
      breakTime: this._safeNumber(sm.breakTime),
      breakCount: this._safeNumber(sm.breakNr),
      daysWorked: this._safeNumber(sm.daysWorked),
      completedTasks: this._safeNumber(sm.nrOfCompletedTasks),
      allTasks: this._safeNumber(sm.nrOfAllTasks),
      avgTimePerDay: this._safeNumber(sm.avgTimeSpentOnDay),
      avgTimePerTask: this._safeNumber(sm.avgTimeSpentOnTask),
      estimateRatio: sm.timeEstimate > 0 ? (sm.timeSpent / sm.timeEstimate) * 100 : null,
    };
  }

  private _getDailyMetrics(worklog: Worklog | null): DailyReviewMetric[] {
    if (!worklog) {
      return [];
    }
    const days: DailyReviewMetric[] = [];
    Object.keys(worklog).forEach((yearKey) => {
      const year = worklog[+yearKey];
      Object.keys(year?.ent ?? {}).forEach((monthKey) => {
        const month = year.ent[+monthKey];
        Object.keys(month?.ent ?? {}).forEach((dayKey) => {
          const day: WorklogDay | undefined = month.ent[+dayKey];
          if (!day) {
            return;
          }
          days.push({
            dateStr: day.dateStr,
            timeSpent: this._safeNumber(day.timeSpent),
            taskCount: day.logEntries?.length ?? 0,
          });
        });
      });
    });
    return days.sort((a, b) => a.dateStr.localeCompare(b.dateStr));
  }

  private _fillWeekDays(
    weekStart: Date,
    metrics: DailyReviewMetric[],
  ): DailyReviewMetric[] {
    const metricMap = new Map(metrics.map((day) => [day.dateStr, day]));
    return Array.from({ length: 7 }, (_value, index) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + index);
      const dateStr = getDbDateStr(date);
      return metricMap.get(dateStr) ?? { dateStr, timeSpent: 0, taskCount: 0 };
    });
  }

  private _getWeekStart(date: Date): Date {
    const firstDayOfWeek = this._dateAdapter.getFirstDayOfWeek();
    const weekStart = new Date(date);
    const distance = (weekStart.getDay() - firstDayOfWeek + 7) % 7;
    weekStart.setDate(weekStart.getDate() - distance);
    weekStart.setHours(0, 0, 0, 0);
    return weekStart;
  }

  private _safeNumber(value: number | null | undefined): number {
    return Number.isFinite(value) ? Number(value) : 0;
  }

  sharePayload = computed<SharePayload>(() => {
    const sm = this.simpleMetrics();
    const workContext = this.activeWorkContext();

    if (!sm) {
      return ShareFormatter.formatPromotion();
    }

    return ShareFormatter.formatWorkSummary(
      {
        totalTimeSpent: sm.timeSpent,
        tasksCompleted: sm.nrOfCompletedTasks,
        dateRange: {
          start: sm.start,
          end: sm.end,
        },
        projectName: workContext?.title,
        detailedMetrics: {
          timeEstimate: sm.timeEstimate,
          totalTasks: sm.nrOfAllTasks,
          daysWorked: sm.daysWorked,
          avgTasksPerDay: sm.avgTasksPerDay,
          avgBreakNr: sm.avgBreakNr,
          avgTimeSpentOnDay: sm.avgTimeSpentOnDay,
          avgTimeSpentOnTask: sm.avgTimeSpentOnTask,
          avgTimeSpentOnTaskIncludingSubTasks: sm.avgTimeSpentOnTaskIncludingSubTasks,
          avgBreakTime: sm.avgBreakTime,
        },
      },
      {
        includeUTM: true,
        includeHashtags: true,
      },
    );
  });
}
