import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { AddTaskPreview, AddTaskPreviewField } from '../add-task-preview.model';
import { T } from '../../../../t.const';
import { TranslateModule } from '@ngx-translate/core';
import { QuickAddSubmitDecisionReason } from '../quick-add-submit-decision.util';

@Component({
  selector: 'add-task-preview',
  standalone: true,
  imports: [MatIcon, TranslateModule],
  templateUrl: './add-task-preview.component.html',
  styleUrl: './add-task-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTaskPreviewComponent {
  T = T;

  preview = input<AddTaskPreview | null>(null);
  submitBlockReason = input<QuickAddSubmitDecisionReason | null>(null);
  clearField = output<AddTaskPreviewField>();

  readonly isVisible = computed(() => {
    const preview = this.preview();
    if (!preview) return false;
    return (
      !!this.submitBlockReason() ||
      preview.hasBlockingAmbiguity ||
      this._fieldsWithoutTitle().length > 0
    );
  });

  readonly titleField = computed(() =>
    this.preview()?.visibleFields.find((field) => field.field === 'title'),
  );

  readonly chipFields = computed(() => this._fieldsWithoutTitle());

  readonly warningMsg = computed(() => {
    const reason = this.submitBlockReason();
    if (reason === 'alwaysPreview') {
      return T.F.TASK.ADD_TASK_BAR.CONFIRM_PREVIEW_TO_CREATE;
    }
    if (reason === 'blockingAmbiguity' || this.preview()?.hasBlockingAmbiguity) {
      return T.F.TASK.ADD_TASK_BAR.NEEDS_CONFIRMATION;
    }
    return null;
  });

  trackByField = (_: number, field: AddTaskPreviewField): string =>
    `${field.field}:${field.label}:${field.value}`;

  onClearField(field: AddTaskPreviewField): void {
    this.clearField.emit(field);
  }

  private _fieldsWithoutTitle(): AddTaskPreviewField[] {
    return this.preview()?.visibleFields.filter((field) => field.field !== 'title') ?? [];
  }
}
