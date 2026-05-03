import { ShortSyntaxConfig } from '../../config/global-config.model';
import { Project } from '../../project/project.model';
import { Tag } from '../../tag/tag.model';
import { RepeatQuickSetting } from '../../task-repeat-cfg/task-repeat-cfg.model';
import { Task, TaskReminderOptionId, TimeSpentOnDay } from '../task.model';
import { TaskAttachment } from '../task-attachment/task-attachment.model';

export type CaptureSource =
  | 'addTaskBar'
  | 'globalQuickAdd'
  | 'widget'
  | 'voice'
  | 'browser'
  | 'urlScheme'
  | 'emailProvider';

export interface CaptureCommand {
  rawText: string;
  source: CaptureSource;
  sourceMeta?: {
    url?: string;
    title?: string;
    selectedText?: string;
    files?: string[];
    receivedAt?: number;
  };
  defaults?: {
    projectId?: string | null;
    date?: string | null;
    time?: string | null;
    tagIds?: string[];
    addToBottom?: boolean;
    addToBacklog?: boolean;
  };
}

export type CaptureParseConfidence = 'exact' | 'inferred' | 'ambiguous' | 'unsupported';

export interface CaptureParseAmbiguity {
  field: keyof ParsedTaskDraft | string;
  reason: string;
  options?: unknown[];
}

export interface CaptureConsumedSyntax {
  field: keyof ParsedTaskDraft | string;
  value: unknown;
}

export interface ParsedTaskDraft {
  title: string;
  projectId: string | null;
  tagIds: string[];
  newTagTitles: string[];
  dueDay?: string | null;
  dueWithTime?: number | null;
  hasPlannedTime?: boolean;
  timeEstimate?: number | null;
  timeSpentOnDay?: TimeSpentOnDay | null;
  reminder?: {
    remindAt?: number | null;
    offsetMs?: number | null;
    optionId?: TaskReminderOptionId | null;
  } | null;
  repeat?: {
    quickSetting?: RepeatQuickSetting | null;
    startDate?: string;
    startTime?: string;
  } | null;
  priority?: number | null;
  attachments: TaskAttachment[];
  confidence: CaptureParseConfidence;
  ambiguities: CaptureParseAmbiguity[];
  consumedSyntax: CaptureConsumedSyntax[];
  sourceTaskChanges: Partial<Task>;
}

export interface ParseCaptureCommandParams {
  command: CaptureCommand;
  config: ShortSyntaxConfig;
  allProjects?: Project[];
  allTags?: Tag[];
  now?: Date;
  mode?: 'combine' | 'replace';
}
