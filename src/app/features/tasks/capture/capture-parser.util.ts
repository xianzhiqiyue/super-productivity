import { getDbDateStr } from '../../../util/get-db-date-str';
import { shortSyntax } from '../short-syntax';
import { Task } from '../task.model';
import {
  CaptureConsumedSyntax,
  ParsedTaskDraft,
  ParseCaptureCommandParams,
} from './capture.model';
import { getCaptureDateAmbiguities } from './capture-ambiguity.util';

export const parseCaptureCommand = async ({
  command,
  config,
  allProjects = [],
  allTags = [],
  now = new Date(),
  mode = 'replace',
}: ParseCaptureCommandParams): Promise<ParsedTaskDraft> => {
  const rawTitle = command.rawText.trim();
  const defaultTagIds = command.defaults?.tagIds ?? [];
  const parsed = await shortSyntax(
    { title: rawTitle, tagIds: defaultTagIds },
    config,
    allTags,
    allProjects,
    now,
    mode,
  );

  const sourceTaskChanges = parsed?.taskChanges ?? {};
  const title = (sourceTaskChanges.title || rawTitle).trim();
  const dateDraft = _getDateDraft(sourceTaskChanges, command.defaults);
  const tagIds = sourceTaskChanges.tagIds ?? defaultTagIds;
  const projectId = parsed?.projectId ?? command.defaults?.projectId ?? null;
  const attachments = parsed?.attachments ?? [];
  const consumedSyntax = _getConsumedSyntax(
    sourceTaskChanges,
    parsed?.projectId,
    attachments,
  );
  const ambiguities = config.isEnableDue ? getCaptureDateAmbiguities(rawTitle) : [];
  const hasDefaults = !!(
    command.defaults?.projectId ||
    command.defaults?.date ||
    command.defaults?.time ||
    command.defaults?.tagIds?.length
  );

  return {
    title,
    projectId,
    tagIds,
    newTagTitles: parsed?.newTagTitles ?? [],
    ...dateDraft,
    timeEstimate: sourceTaskChanges.timeEstimate ?? null,
    timeSpentOnDay: sourceTaskChanges.timeSpentOnDay ?? null,
    reminder: parsed?.remindAt ? { remindAt: parsed.remindAt } : null,
    repeat: null,
    priority: null,
    attachments,
    confidence: ambiguities.length
      ? 'ambiguous'
      : consumedSyntax.length
        ? 'exact'
        : hasDefaults
          ? 'inferred'
          : 'exact',
    ambiguities,
    consumedSyntax,
    sourceTaskChanges,
  };
};

const _getDateDraft = (
  taskChanges: Partial<Task>,
  defaults?: ParseCaptureCommandParams['command']['defaults'],
): Pick<ParsedTaskDraft, 'dueDay' | 'dueWithTime' | 'hasPlannedTime'> => {
  if (typeof taskChanges.dueWithTime === 'number') {
    if (taskChanges.hasPlannedTime === false) {
      return {
        dueDay: getDbDateStr(taskChanges.dueWithTime),
        dueWithTime: null,
        hasPlannedTime: false,
      };
    }
    return {
      dueDay: null,
      dueWithTime: taskChanges.dueWithTime,
      hasPlannedTime: true,
    };
  }

  if (defaults?.date) {
    if (defaults.time) {
      const [year, month, day] = defaults.date.split('-').map(Number);
      const [hours, minutes] = defaults.time.split(':').map(Number);
      const date = new Date(year, month - 1, day, hours, minutes, 0, 0);
      return {
        dueDay: null,
        dueWithTime: date.getTime(),
        hasPlannedTime: true,
      };
    }
    return {
      dueDay: defaults.date,
      dueWithTime: null,
      hasPlannedTime: false,
    };
  }

  return {
    dueDay: null,
    dueWithTime: null,
    hasPlannedTime: undefined,
  };
};

const _getConsumedSyntax = (
  taskChanges: Partial<Task>,
  projectId: string | undefined,
  attachments: unknown[],
): CaptureConsumedSyntax[] => {
  const consumed: CaptureConsumedSyntax[] = [];
  if (projectId) {
    consumed.push({ field: 'projectId', value: projectId });
  }
  if (taskChanges.tagIds?.length) {
    consumed.push({ field: 'tagIds', value: taskChanges.tagIds });
  }
  if (typeof taskChanges.dueWithTime === 'number') {
    consumed.push({ field: 'dueWithTime', value: taskChanges.dueWithTime });
  }
  if (typeof taskChanges.timeEstimate === 'number') {
    consumed.push({ field: 'timeEstimate', value: taskChanges.timeEstimate });
  }
  if (taskChanges.timeSpentOnDay) {
    consumed.push({ field: 'timeSpentOnDay', value: taskChanges.timeSpentOnDay });
  }
  if (attachments.length) {
    consumed.push({ field: 'attachments', value: attachments });
  }
  return consumed;
};
