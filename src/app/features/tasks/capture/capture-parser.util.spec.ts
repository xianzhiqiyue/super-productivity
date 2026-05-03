import { ShortSyntaxConfig } from '../../config/global-config.model';
import { Project } from '../../project/project.model';
import { Tag } from '../../tag/tag.model';
import { parseCaptureCommand } from './capture-parser.util';

const H = 60 * 60 * 1000;
const M = 60 * 1000;
const config: ShortSyntaxConfig = {
  isEnableDue: true,
  isEnableProject: true,
  isEnableTag: true,
  urlBehavior: 'extract',
};
const now = new Date(2026, 4, 3, 10, 0, 0, 0);

const project = (id: string, title: string): Project =>
  ({
    id,
    title,
    taskIds: [],
    backlogTaskIds: [],
    noteIds: [],
    isArchived: false,
    isHiddenFromMenu: false,
  }) as unknown as Project;

const tag = (id: string, title: string): Tag =>
  ({
    id,
    title,
    taskIds: [],
  }) as unknown as Tag;

describe('parseCaptureCommand', () => {
  it('returns a plain exact draft when no short syntax or defaults are present', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: 'Write report', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result).toEqual(
      jasmine.objectContaining({
        title: 'Write report',
        projectId: null,
        tagIds: [],
        dueDay: null,
        dueWithTime: null,
        timeEstimate: null,
        confidence: 'exact',
        consumedSyntax: [],
      }),
    );
  });

  it('applies defaults when no short syntax is found', async () => {
    const result = await parseCaptureCommand({
      command: {
        rawText: 'Write report',
        source: 'addTaskBar',
        defaults: {
          projectId: 'project-1',
          tagIds: ['tag-1'],
          date: '2026-05-04',
          time: '09:30',
        },
      },
      config,
      now,
    });

    expect(result.projectId).toBe('project-1');
    expect(result.tagIds).toEqual(['tag-1']);
    expect(result.dueDay).toBeNull();
    expect(result.dueWithTime).toBe(new Date(2026, 4, 4, 9, 30, 0, 0).getTime());
    expect(result.hasPlannedTime).toBeTrue();
    expect(result.confidence).toBe('inferred');
  });

  it('maps existing project and tag short syntax', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: 'Write report +Work #urgent', source: 'addTaskBar' },
      config,
      allProjects: [project('project-work', 'Work')],
      allTags: [tag('tag-urgent', 'urgent')],
      now,
    });

    expect(result.title).toBe('Write report');
    expect(result.projectId).toBe('project-work');
    expect(result.tagIds).toEqual(['tag-urgent']);
    expect(result.newTagTitles).toEqual([]);
    expect(result.consumedSyntax.map((syntax) => syntax.field)).toContain('projectId');
    expect(result.consumedSyntax.map((syntax) => syntax.field)).toContain('tagIds');
  });

  it('keeps unknown tag titles for confirmation by caller', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: 'Write report #newtag', source: 'addTaskBar' },
      config,
      allTags: [],
      now,
    });

    expect(result.title).toBe('Write report');
    expect(result.tagIds).toEqual([]);
    expect(result.newTagTitles).toEqual(['newtag']);
  });

  it('maps date-only short syntax to dueDay', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: 'Write report @tomorrow', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.title).toBe('Write report');
    expect(result.dueDay).toBe('2026-05-04');
    expect(result.dueWithTime).toBeNull();
    expect(result.hasPlannedTime).toBeFalse();
  });

  it('maps date-time short syntax to dueWithTime', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: 'Write report @tomorrow 5pm', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.title).toBe('Write report');
    expect(result.dueDay).toBeNull();
    expect(result.dueWithTime).toBe(new Date(2026, 4, 4, 17, 0, 0, 0).getTime());
    expect(result.hasPlannedTime).toBeTrue();
  });

  it('maps exact Chinese due syntax to dueDay', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: '写报告 @明天', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.title).toBe('写报告');
    expect(result.dueDay).toBe('2026-05-04');
    expect(result.dueWithTime).toBeNull();
    expect(result.hasPlannedTime).toBeFalse();
    expect(result.confidence).toBe('exact');
    expect(result.ambiguities).toEqual([]);
  });

  it('maps Chinese weekday due syntax to dueDay', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: '提交周报 @下周五', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.title).toBe('提交周报');
    expect(result.dueDay).toBe('2026-05-15');
    expect(result.dueWithTime).toBeNull();
    expect(result.hasPlannedTime).toBeFalse();
    expect(result.confidence).toBe('exact');
  });

  it('maps Chinese due syntax with time to dueWithTime', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: '提交周报 @下周五 下午5点', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.title).toBe('提交周报');
    expect(result.dueDay).toBeNull();
    expect(result.dueWithTime).toBe(new Date(2026, 4, 15, 17, 0, 0, 0).getTime());
    expect(result.hasPlannedTime).toBeTrue();
    expect(result.confidence).toBe('exact');
  });

  it('marks vague English due syntax as ambiguous', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: 'Call Alice @soon', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.confidence).toBe('ambiguous');
    expect(result.ambiguities).toEqual([
      {
        field: 'dueDay',
        reason: 'vague relative date',
        options: ['soon'],
      },
    ]);
  });

  it('marks vague Chinese due syntax as ambiguous', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: '联系客户 @下周', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.confidence).toBe('ambiguous');
    expect(result.ambiguities).toEqual([
      {
        field: 'dueDay',
        reason: 'Chinese date range without exact day',
        options: ['下周'],
      },
    ]);
  });

  it('maps estimate and spent syntax', async () => {
    const result = await parseCaptureCommand({
      command: { rawText: 'Write report 30m/1h', source: 'addTaskBar' },
      config,
      now,
    });

    expect(result.title).toBe('Write report');
    expect(result.timeEstimate).toBe(H);
    expect(Object.values(result.timeSpentOnDay || {})).toEqual([30 * M]);
  });

  it('maps URL attachments through existing short syntax behavior', async () => {
    const result = await parseCaptureCommand({
      command: {
        rawText: 'Read article https://example.com/post',
        source: 'browser',
      },
      config,
      now,
    });

    expect(result.title).toBe('Read article');
    expect(result.attachments.length).toBe(1);
    expect(result.attachments[0]).toEqual(
      jasmine.objectContaining({
        type: 'LINK',
        path: 'https://example.com/post',
      }),
    );
  });

  it('preserves default tags when mode combines parsed tags', async () => {
    const result = await parseCaptureCommand({
      command: {
        rawText: 'Write report #urgent',
        source: 'addTaskBar',
        defaults: { tagIds: ['tag-default'] },
      },
      config,
      allTags: [tag('tag-urgent', 'urgent')],
      now,
      mode: 'combine',
    });

    expect(result.tagIds).toEqual(['tag-default', 'tag-urgent']);
  });
});
