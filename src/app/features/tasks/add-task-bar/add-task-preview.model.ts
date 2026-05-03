import { ParsedTaskDraft } from '../capture/capture.model';

export type AddTaskPreviewFieldId =
  | 'title'
  | 'project'
  | 'date'
  | 'time'
  | 'tag'
  | 'newTag'
  | 'estimate'
  | 'spent'
  | 'reminder'
  | 'repeat'
  | 'priority'
  | 'attachment';

export type AddTaskPreviewFieldSource = 'parser' | 'manual' | 'default';

export interface AddTaskPreviewField {
  field: AddTaskPreviewFieldId;
  label: string;
  value: string;
  source: AddTaskPreviewFieldSource;
  canClear: boolean;
}

export interface AddTaskPreview {
  draft: ParsedTaskDraft;
  visibleFields: AddTaskPreviewField[];
  hasBlockingAmbiguity: boolean;
}
