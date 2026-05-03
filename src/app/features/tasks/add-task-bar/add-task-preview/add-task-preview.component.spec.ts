import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddTaskPreviewComponent } from './add-task-preview.component';
import { AddTaskPreview } from '../add-task-preview.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

describe('AddTaskPreviewComponent', () => {
  let fixture: ComponentFixture<AddTaskPreviewComponent>;

  const createPreview = (partial: Partial<AddTaskPreview> = {}): AddTaskPreview => ({
    draft: {
      title: 'Write report',
      projectId: null,
      tagIds: [],
      newTagTitles: [],
      attachments: [],
      confidence: 'exact',
      ambiguities: [],
      consumedSyntax: [],
      sourceTaskChanges: {},
    },
    visibleFields: [
      {
        field: 'title',
        label: 'Title',
        value: 'Write report',
        source: 'default',
        canClear: false,
      },
      {
        field: 'date',
        label: 'Date',
        value: '2026-05-03',
        source: 'parser',
        canClear: true,
      },
    ],
    hasBlockingAmbiguity: false,
    ...partial,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddTaskPreviewComponent, TranslateModule.forRoot()],
    }).compileComponents();

    const translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en', {
      F: {
        TASK: {
          ADD_TASK_BAR: {
            CONFIRM_PREVIEW_TO_CREATE: 'Confirm preview to create',
            NEEDS_CONFIRMATION: 'Needs confirmation',
          },
        },
      },
    });
    translateService.use('en');

    fixture = TestBed.createComponent(AddTaskPreviewComponent);
  });

  it('renders title and preview chips', () => {
    fixture.componentRef.setInput('preview', createPreview());
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.preview-title')?.textContent?.trim()).toBe('Write report');
    expect(el.querySelector('.preview-chip-label')?.textContent?.trim()).toBe('Date');
    expect(el.querySelector('.preview-chip-value')?.textContent?.trim()).toBe(
      '2026-05-03',
    );
  });

  it('stays hidden when preview only contains a title and has no ambiguity', () => {
    fixture.componentRef.setInput(
      'preview',
      createPreview({
        visibleFields: [
          {
            field: 'title',
            label: 'Title',
            value: 'Inbox task',
            source: 'default',
            canClear: false,
          },
        ],
      }),
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.add-task-preview')).toBeNull();
  });

  it('shows warning state for blocking ambiguity', () => {
    fixture.componentRef.setInput(
      'preview',
      createPreview({
        hasBlockingAmbiguity: true,
      }),
    );
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.add-task-preview')?.classList).toContain(
      'has-blocking-ambiguity',
    );
    expect(el.querySelector('.preview-warning')?.textContent).toContain(
      'Needs confirmation',
    );
  });

  it('shows a submit-block confirmation message', () => {
    fixture.componentRef.setInput(
      'preview',
      createPreview({
        visibleFields: [
          {
            field: 'title',
            label: 'Title',
            value: 'Inbox task',
            source: 'default',
            canClear: false,
          },
        ],
      }),
    );
    fixture.componentRef.setInput('submitBlockReason', 'alwaysPreview');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.add-task-preview')?.classList).toContain(
      'has-submit-block',
    );
    expect(el.querySelector('.preview-warning')?.textContent).toContain(
      'Confirm preview to create',
    );
  });

  it('emits clearField when clear button is clicked', () => {
    const clearSpy = jasmine.createSpy('clearField');
    fixture.componentRef.setInput('preview', createPreview());
    fixture.componentInstance.clearField.subscribe(clearSpy);
    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('.preview-chip-clear');
    button.click();

    expect(clearSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        field: 'date',
        value: '2026-05-03',
      }),
    );
  });
});
