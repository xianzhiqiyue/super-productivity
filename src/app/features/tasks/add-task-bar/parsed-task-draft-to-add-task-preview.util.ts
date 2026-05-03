import { ParsedTaskDraft } from '../capture/capture.model';
import {
  AddTaskPreview,
  AddTaskPreviewField,
  AddTaskPreviewFieldId,
  AddTaskPreviewFieldSource,
} from './add-task-preview.model';

export interface BuildAddTaskPreviewParams {
  draft: ParsedTaskDraft;
  projectTitleById?: Record<string, string>;
  tagTitleById?: Record<string, string>;
}

const M = 60 * 1000;
const H = 60 * M;

export const parsedTaskDraftToAddTaskPreview = ({
  draft,
  projectTitleById = {},
  tagTitleById = {},
}: BuildAddTaskPreviewParams): AddTaskPreview => ({
  draft,
  visibleFields: [
    _field('title', 'Title', draft.title, _sourceForField(draft, 'title'), false),
    _projectField(draft, projectTitleById),
    ..._dateTimeFields(draft),
    ..._tagFields(draft, tagTitleById),
    ..._newTagFields(draft),
    _durationField(
      'estimate',
      'Estimate',
      draft.timeEstimate,
      _sourceForField(draft, 'timeEstimate'),
    ),
    _spentField(draft),
    _reminderField(draft),
    _repeatField(draft),
    _priorityField(draft),
    _attachmentsField(draft),
  ].filter((field): field is AddTaskPreviewField => !!field),
  hasBlockingAmbiguity:
    draft.confidence === 'ambiguous' ||
    draft.confidence === 'unsupported' ||
    draft.ambiguities.length > 0,
});

const _projectField = (
  draft: ParsedTaskDraft,
  projectTitleById: Record<string, string>,
): AddTaskPreviewField | null =>
  draft.projectId
    ? _field(
        'project',
        'Project',
        projectTitleById[draft.projectId] || draft.projectId,
        _sourceForField(draft, 'projectId'),
      )
    : null;

const _dateTimeFields = (draft: ParsedTaskDraft): AddTaskPreviewField[] => {
  if (draft.dueWithTime) {
    const date = new Date(draft.dueWithTime);
    return [
      _field('date', 'Date', _formatDate(date), _sourceForField(draft, 'dueWithTime')),
      _field('time', 'Time', _formatTime(date), _sourceForField(draft, 'dueWithTime')),
    ];
  }

  if (draft.dueDay) {
    return [_field('date', 'Date', draft.dueDay, _sourceForField(draft, 'dueWithTime'))];
  }

  return [];
};

const _tagFields = (
  draft: ParsedTaskDraft,
  tagTitleById: Record<string, string>,
): AddTaskPreviewField[] =>
  draft.tagIds.map((tagId) =>
    _field('tag', 'Tag', tagTitleById[tagId] || tagId, _sourceForField(draft, 'tagIds')),
  );

const _newTagFields = (draft: ParsedTaskDraft): AddTaskPreviewField[] =>
  draft.newTagTitles.map((title) =>
    _field('newTag', 'New tag', title, _sourceForField(draft, 'newTagTitles')),
  );

const _spentField = (draft: ParsedTaskDraft): AddTaskPreviewField | null => {
  if (!draft.timeSpentOnDay) return null;
  const spentMs = Object.values(draft.timeSpentOnDay).reduce(
    (sum, value) => sum + value,
    0,
  );
  return _durationField(
    'spent',
    'Spent',
    spentMs,
    _sourceForField(draft, 'timeSpentOnDay'),
  );
};

const _reminderField = (draft: ParsedTaskDraft): AddTaskPreviewField | null => {
  const reminder = draft.reminder;
  if (!reminder) return null;
  const value =
    typeof reminder.remindAt === 'number'
      ? `${_formatDate(new Date(reminder.remindAt))} ${_formatTime(new Date(reminder.remindAt))}`
      : reminder.optionId || _formatDuration(reminder.offsetMs || 0);
  return _field('reminder', 'Reminder', value, _sourceForField(draft, 'reminder'));
};

const _repeatField = (draft: ParsedTaskDraft): AddTaskPreviewField | null =>
  draft.repeat?.quickSetting
    ? _field(
        'repeat',
        'Repeat',
        draft.repeat.quickSetting,
        _sourceForField(draft, 'repeat'),
      )
    : null;

const _priorityField = (draft: ParsedTaskDraft): AddTaskPreviewField | null =>
  typeof draft.priority === 'number'
    ? _field(
        'priority',
        'Priority',
        String(draft.priority),
        _sourceForField(draft, 'priority'),
      )
    : null;

const _attachmentsField = (draft: ParsedTaskDraft): AddTaskPreviewField | null =>
  draft.attachments.length
    ? _field(
        'attachment',
        'Attachment',
        String(draft.attachments.length),
        _sourceForField(draft, 'attachments'),
      )
    : null;

const _durationField = (
  field: AddTaskPreviewFieldId,
  label: string,
  durationMs: number | null | undefined,
  source: AddTaskPreviewFieldSource,
): AddTaskPreviewField | null =>
  typeof durationMs === 'number' && durationMs > 0
    ? _field(field, label, _formatDuration(durationMs), source)
    : null;

const _field = (
  field: AddTaskPreviewFieldId,
  label: string,
  value: string,
  source: AddTaskPreviewFieldSource,
  canClear = true,
): AddTaskPreviewField => ({
  field,
  label,
  value,
  source,
  canClear,
});

const _sourceForField = (
  draft: ParsedTaskDraft,
  field: string,
): AddTaskPreviewFieldSource =>
  draft.consumedSyntax.some((syntax) => syntax.field === field) ? 'parser' : 'default';

const _formatDate = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

const _formatTime = (date: Date): string =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const _formatDuration = (durationMs: number): string => {
  const hours = Math.floor(durationMs / H);
  const minutes = Math.round((durationMs % H) / M);
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  return `${minutes}m`;
};
