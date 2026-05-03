import { AddTaskPreview } from './add-task-preview.model';
import { getQuickAddSubmitDecision } from './quick-add-submit-decision.util';

const createPreview = (partial: Partial<AddTaskPreview> = {}): AddTaskPreview => ({
  draft: {
    title: 'Write report',
    projectId: null,
    tagIds: [],
    newTagTitles: [],
    dueDay: null,
    dueWithTime: null,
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
  },
  visibleFields: [],
  hasBlockingAmbiguity: false,
  ...partial,
});

describe('getQuickAddSubmitDecision', () => {
  it('submits in smart mode for exact previews', () => {
    expect(
      getQuickAddSubmitDecision({
        preview: createPreview(),
        config: { quickAddPreviewMode: 'smart' },
        isPreviewConfirmed: false,
      }),
    ).toEqual({ shouldSubmit: true });
  });

  it('submits when no preview exists', () => {
    expect(
      getQuickAddSubmitDecision({
        preview: null,
        config: { quickAddPreviewMode: 'always' },
        isPreviewConfirmed: false,
      }),
    ).toEqual({ shouldSubmit: true });
  });

  it('blocks the first submit in always-preview mode', () => {
    expect(
      getQuickAddSubmitDecision({
        preview: createPreview(),
        config: { quickAddPreviewMode: 'always' },
        isPreviewConfirmed: false,
      }),
    ).toEqual({ shouldSubmit: false, reason: 'alwaysPreview' });
  });

  it('allows submit after the current preview was confirmed', () => {
    expect(
      getQuickAddSubmitDecision({
        preview: createPreview({ hasBlockingAmbiguity: true }),
        config: {
          quickAddPreviewMode: 'always',
          isBlockQuickAddOnParserAmbiguity: true,
        },
        isPreviewConfirmed: true,
      }),
    ).toEqual({ shouldSubmit: true });
  });

  it('blocks ambiguous previews only when ambiguity blocking is enabled', () => {
    expect(
      getQuickAddSubmitDecision({
        preview: createPreview({ hasBlockingAmbiguity: true }),
        config: {
          quickAddPreviewMode: 'smart',
          isBlockQuickAddOnParserAmbiguity: true,
        },
        isPreviewConfirmed: false,
      }),
    ).toEqual({ shouldSubmit: false, reason: 'blockingAmbiguity' });

    expect(
      getQuickAddSubmitDecision({
        preview: createPreview({ hasBlockingAmbiguity: true }),
        config: {
          quickAddPreviewMode: 'smart',
          isBlockQuickAddOnParserAmbiguity: false,
        },
        isPreviewConfirmed: false,
      }),
    ).toEqual({ shouldSubmit: true });
  });

  it('keeps off mode as a complete submit-behavior escape hatch', () => {
    expect(
      getQuickAddSubmitDecision({
        preview: createPreview({ hasBlockingAmbiguity: true }),
        config: {
          quickAddPreviewMode: 'off',
          isBlockQuickAddOnParserAmbiguity: true,
        },
        isPreviewConfirmed: false,
      }),
    ).toEqual({ shouldSubmit: true });
  });
});
