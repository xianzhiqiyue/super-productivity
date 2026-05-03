import { AddTaskPreview } from './add-task-preview.model';
import { ShortSyntaxConfig } from '../../config/global-config.model';

export interface QuickAddSubmitDecisionConfig {
  quickAddPreviewMode?: ShortSyntaxConfig['quickAddPreviewMode'];
  isBlockQuickAddOnParserAmbiguity?: ShortSyntaxConfig['isBlockQuickAddOnParserAmbiguity'];
}

export type QuickAddSubmitDecisionReason = 'alwaysPreview' | 'blockingAmbiguity';

export interface QuickAddSubmitDecisionParams {
  preview: AddTaskPreview | null;
  config?: QuickAddSubmitDecisionConfig | null;
  isPreviewConfirmed: boolean;
}

export interface QuickAddSubmitDecision {
  shouldSubmit: boolean;
  reason?: QuickAddSubmitDecisionReason;
}

export const getQuickAddSubmitDecision = ({
  preview,
  config,
  isPreviewConfirmed,
}: QuickAddSubmitDecisionParams): QuickAddSubmitDecision => {
  const mode = config?.quickAddPreviewMode ?? 'smart';

  if (mode === 'off' || !preview || isPreviewConfirmed) {
    return { shouldSubmit: true };
  }

  if (mode === 'always') {
    return { shouldSubmit: false, reason: 'alwaysPreview' };
  }

  if (config?.isBlockQuickAddOnParserAmbiguity && preview.hasBlockingAmbiguity) {
    return { shouldSubmit: false, reason: 'blockingAmbiguity' };
  }

  return { shouldSubmit: true };
};
