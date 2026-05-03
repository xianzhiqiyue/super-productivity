import { ParsedTaskDraft } from '../capture/capture.model';
import { TaskAttachment } from '../task-attachment/task-attachment.model';
import { parsedTaskDraftToAddTaskPreview } from './parsed-task-draft-to-add-task-preview.util';

const M = 60 * 1000;
const H = 60 * M;
const at = (day: string, hour: number, minute = 0): number =>
  new Date(
    `${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`,
  ).getTime();

const createDraft = (partial: Partial<ParsedTaskDraft> = {}): ParsedTaskDraft => ({
  title: 'Write report',
  projectId: null,
  tagIds: [],
  newTagTitles: [],
  dueDay: null,
  dueWithTime: null,
  hasPlannedTime: undefined,
  timeEstimate: null,
  timeSpentOnDay: null,
  reminder: null,
  repeat: null,
  priority: null,
  attachments: [],
  confidence: 'exact',
  ambiguities: [],
  consumedSyntax: [],
  sourceTaskChanges: {},
  ...partial,
});

describe('parsedTaskDraftToAddTaskPreview', () => {
  it('maps exact parser fields to stable preview chips', () => {
    const preview = parsedTaskDraftToAddTaskPreview({
      draft: createDraft({
        projectId: 'project-1',
        tagIds: ['tag-1'],
        newTagTitles: ['newtag'],
        dueWithTime: at('2026-05-03', 17, 30),
        hasPlannedTime: true,
        timeEstimate: 30 * M,
        timeSpentOnDay: Object.fromEntries([['2026-05-03', H]]),
        reminder: { remindAt: at('2026-05-03', 17) },
        repeat: { quickSetting: 'DAILY' },
        priority: 2,
        attachments: [{ id: 'attachment-1' } as TaskAttachment],
        consumedSyntax: [
          { field: 'projectId', value: 'project-1' },
          { field: 'tagIds', value: ['tag-1'] },
          { field: 'dueWithTime', value: at('2026-05-03', 17, 30) },
          { field: 'timeEstimate', value: 30 * M },
          { field: 'timeSpentOnDay', value: Object.fromEntries([['2026-05-03', H]]) },
          { field: 'attachments', value: [{ id: 'attachment-1' }] },
        ],
      }),
      projectTitleById: Object.fromEntries([['project-1', 'Work']]),
      tagTitleById: Object.fromEntries([['tag-1', 'urgent']]),
    });

    expect(preview.hasBlockingAmbiguity).toBe(false);
    expect(
      preview.visibleFields.map(({ field, label, value, source }) => ({
        field,
        label,
        value,
        source,
      })),
    ).toEqual([
      { field: 'title', label: 'Title', value: 'Write report', source: 'default' },
      { field: 'project', label: 'Project', value: 'Work', source: 'parser' },
      { field: 'date', label: 'Date', value: '2026-05-03', source: 'parser' },
      { field: 'time', label: 'Time', value: '17:30', source: 'parser' },
      { field: 'tag', label: 'Tag', value: 'urgent', source: 'parser' },
      { field: 'newTag', label: 'New tag', value: 'newtag', source: 'default' },
      { field: 'estimate', label: 'Estimate', value: '30m', source: 'parser' },
      { field: 'spent', label: 'Spent', value: '1h', source: 'parser' },
      {
        field: 'reminder',
        label: 'Reminder',
        value: '2026-05-03 17:00',
        source: 'default',
      },
      { field: 'repeat', label: 'Repeat', value: 'DAILY', source: 'default' },
      { field: 'priority', label: 'Priority', value: '2', source: 'default' },
      { field: 'attachment', label: 'Attachment', value: '1', source: 'parser' },
    ]);
  });

  it('maps date-only draft and falls back to ids when display maps are missing', () => {
    const preview = parsedTaskDraftToAddTaskPreview({
      draft: createDraft({
        projectId: 'project-1',
        tagIds: ['tag-1'],
        dueDay: '2026-05-03',
      }),
    });

    expect(
      preview.visibleFields.map(({ field, value, source }) => ({
        field,
        value,
        source,
      })),
    ).toEqual([
      { field: 'title', value: 'Write report', source: 'default' },
      { field: 'project', value: 'project-1', source: 'default' },
      { field: 'date', value: '2026-05-03', source: 'default' },
      { field: 'tag', value: 'tag-1', source: 'default' },
    ]);
  });

  it('flags ambiguous and unsupported drafts as blocking', () => {
    expect(
      parsedTaskDraftToAddTaskPreview({
        draft: createDraft({ confidence: 'ambiguous' }),
      }).hasBlockingAmbiguity,
    ).toBe(true);
    expect(
      parsedTaskDraftToAddTaskPreview({
        draft: createDraft({
          confidence: 'exact',
          ambiguities: [{ field: 'dueDay', reason: 'multiple date candidates' }],
        }),
      }).hasBlockingAmbiguity,
    ).toBe(true);
  });

  it('does not show empty optional fields', () => {
    const preview = parsedTaskDraftToAddTaskPreview({
      draft: createDraft({ title: 'Inbox task' }),
    });

    expect(preview.visibleFields).toEqual([
      {
        field: 'title',
        label: 'Title',
        value: 'Inbox task',
        source: 'default',
        canClear: false,
      },
    ]);
  });
});
