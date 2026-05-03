import { Task, TimeSpentOnDay } from '../../tasks/task.model';
import { TaskRepeatCfg } from '../../task-repeat-cfg/task-repeat-cfg.model';
import { ScheduleFromCalendarEvent } from '../schedule.model';

export type ScheduleProjectionItemKind =
  | 'task'
  | 'repeatProjection'
  | 'calendarEvent'
  | 'deadline';

export type ScheduleProjectionTimeKind = 'timed' | 'allDay' | 'floating';

export interface ScheduleProjectionRange {
  dayDates: string[];
  todayStr: string;
  startOfNextDayDiffMs: number;
}

export interface ScheduleProjectionItemBase<TSource = unknown> {
  id: string;
  kind: ScheduleProjectionItemKind;
  timeKind: ScheduleProjectionTimeKind;
  sourceId: string;
  day: string;
  title: string;
  start?: number;
  end?: number;
  duration?: number;
  color?: string;
  icon?: string;
  isDone?: boolean;
  isMutable: boolean;
  source: TSource;
}

export type ScheduleProjectionTaskItem = ScheduleProjectionItemBase<Task> & {
  kind: 'task';
};

export type ScheduleProjectionRepeatItem = ScheduleProjectionItemBase<TaskRepeatCfg> & {
  kind: 'repeatProjection';
};

export type ScheduleProjectionCalendarItem =
  ScheduleProjectionItemBase<ScheduleFromCalendarEvent> & {
    kind: 'calendarEvent';
  };

export type ScheduleProjectionDeadlineItem = ScheduleProjectionItemBase<Task> & {
  kind: 'deadline';
};

export type ScheduleProjectionItem =
  | ScheduleProjectionTaskItem
  | ScheduleProjectionRepeatItem
  | ScheduleProjectionCalendarItem
  | ScheduleProjectionDeadlineItem;

export interface ScheduleProjectionDay {
  dayDate: string;
  timed: ScheduleProjectionItem[];
  allDay: ScheduleProjectionItem[];
  floating: ScheduleProjectionItem[];
  deadlines: ScheduleProjectionDeadlineItem[];
}

export interface BuildScheduleProjectionParams extends ScheduleProjectionRange {
  tasks: Task[];
  plannerDayMap?: Record<string, Task[]>;
  repeatCfgs?: TaskRepeatCfg[];
  calendarEntries?: { items: ScheduleFromCalendarEvent[] }[];
  options?: {
    includeDone?: boolean;
    includeDeadlines?: boolean;
    includeFloatingPlannedTasks?: boolean;
    includeAllDayCalendarEvents?: boolean;
    timeSpentOnDay?: TimeSpentOnDay;
  };
}
