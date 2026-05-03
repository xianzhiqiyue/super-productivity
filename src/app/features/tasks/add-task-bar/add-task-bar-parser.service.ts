import { inject, Injectable } from '@angular/core';
import { Project } from '../../project/project.model';
import { Tag } from '../../tag/tag.model';
import { AddTaskBarStateService } from './add-task-bar-state.service';
import { SHORT_SYNTAX_TIME_REG_EX } from '../short-syntax';
import { ShortSyntaxConfig } from '../../config/global-config.model';
import { getDbDateStr } from '../../../util/get-db-date-str';
import { parseCaptureCommand } from '../capture/capture-parser.util';
import { TimeSpentOnDay } from '../task.model';
import { TaskAttachment } from '../task-attachment/task-attachment.model';
import { parsedTaskDraftToAddTaskPreview } from './parsed-task-draft-to-add-task-preview.util';

interface PreviousParseResult {
  cleanText: string | null;
  projectId: string | null;
  tagIds: string[];
  newTagTitles: string[];
  timeSpentOnDay: TimeSpentOnDay | null;
  timeEstimate: number | null;
  dueDate: string | null;
  dueTime: string | null;
  attachments: TaskAttachment[];
}

@Injectable()
export class AddTaskBarParserService {
  private readonly _stateService = inject(AddTaskBarStateService);
  private _previousParseResult: PreviousParseResult | null = null;
  private _parseRunId = 0;

  private _arraysEqual<T>(a: T[], b: T[]): boolean {
    return a.length === b.length && a.every((val, i) => val === b[i]);
  }

  private _datesEqual(a: string | null, b: string | null): boolean {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    return a === b;
  }

  async parseAndUpdateText(
    text: string,
    config: ShortSyntaxConfig | null,
    allProjects: Project[],
    allTags: Tag[],
    defaultProject: Project,
    defaultDate?: string,
    defaultTime?: string,
  ): Promise<void> {
    const parseRunId = ++this._parseRunId;

    if (!text || !config) {
      this._previousParseResult = null;
      this._stateService.clearPreview();
      return;
    }

    // Get current tags from state to preserve pre-selected tags
    const currentState = this._stateService.state();
    const parseResult = await parseCaptureCommand({
      command: {
        rawText: text,
        source: 'addTaskBar',
        defaults: {
          tagIds: currentState.tagIdsFromTxt,
        },
      },
      config,
      allTags,
      allProjects,
      mode: 'replace',
    });

    if (parseRunId !== this._parseRunId) {
      return;
    }

    const hasParsedSyntax = parseResult.consumedSyntax.length > 0;
    const hasParsedProject = parseResult.consumedSyntax.some(
      (syntax) => syntax.field === 'projectId',
    );
    const hasParsedDate = parseResult.consumedSyntax.some(
      (syntax) => syntax.field === 'dueWithTime',
    );

    let dueDate: string | null = null;
    let dueTime: string | null = null;

    if (hasParsedDate) {
      dueDate = parseResult.dueDay || null;

      if (parseResult.dueWithTime) {
        const dueDateObj = new Date(parseResult.dueWithTime);
        dueDate = parseResult.dueDay || parseResult.sourceTaskChanges.dueDay || null;
        if (!dueDate) {
          dueDate = parseResult.dueWithTime ? getDbDateStr(dueDateObj) : null;
        }

        if (parseResult.hasPlannedTime !== false) {
          const hours = dueDateObj.getHours().toString().padStart(2, '0');
          const minutes = dueDateObj.getMinutes().toString().padStart(2, '0');
          const timeStr = `${hours}:${minutes}`;

          if (timeStr !== '00:00') {
            dueTime = timeStr;
          }
        }
      }
    } else {
      // Preserve current date/time if user has selected them, otherwise use defaults.
      dueDate = currentState.date || (defaultDate ? defaultDate : null);
      dueTime = currentState.time || defaultTime || null;
    }

    const currentResult: PreviousParseResult = {
      cleanText: hasParsedSyntax ? parseResult.title : text,
      projectId: hasParsedProject
        ? parseResult.projectId
        : this._stateService.isAutoDetected()
          ? defaultProject?.id || null
          : null,
      tagIds: parseResult.tagIds,
      newTagTitles: parseResult.newTagTitles || currentState.newTagTitles,
      timeSpentOnDay: parseResult.timeSpentOnDay || null,
      timeEstimate: parseResult.timeEstimate || null,
      dueDate,
      dueTime,
      attachments: parseResult.attachments || [],
    };

    // Compare with previous result and only update changed values
    if (
      !this._previousParseResult ||
      this._previousParseResult.cleanText !== currentResult.cleanText
    ) {
      this._stateService.updateCleanText(currentResult.cleanText);
    }

    if (
      !this._previousParseResult ||
      this._previousParseResult.projectId !== currentResult.projectId
    ) {
      if (currentResult.projectId) {
        const foundProject = allProjects.find((p) => p.id === currentResult.projectId);
        if (foundProject) {
          this._stateService.setAutoDetectedProjectId(foundProject.id);
        }
      } else if (this._stateService.isAutoDetected()) {
        if (defaultProject?.id) {
          this._stateService.updateProjectId(defaultProject.id);
        }
      }
    }

    if (
      !this._previousParseResult ||
      !this._arraysEqual(this._previousParseResult.tagIds, currentResult.tagIds)
    ) {
      this._stateService.updateTagIdsFromTxt(currentResult.tagIds);
    }

    if (
      !this._previousParseResult ||
      !this._arraysEqual(
        this._previousParseResult.newTagTitles,
        currentResult.newTagTitles,
      )
    ) {
      this._stateService.updateNewTagTitles(currentResult.newTagTitles);
    }

    const prevTimeSpentOnDay = this._previousParseResult?.timeSpentOnDay || null;
    const currTimeSpentOnDay = currentResult.timeSpentOnDay;

    if (
      !this._previousParseResult ||
      // Check for field existence change
      (prevTimeSpentOnDay === null) !== (currTimeSpentOnDay === null) ||
      // Check for any discrepancy between all recorded time spent
      (prevTimeSpentOnDay !== null &&
        currTimeSpentOnDay !== null &&
        (Object.keys(prevTimeSpentOnDay).length !==
          Object.keys(currTimeSpentOnDay).length ||
          Object.keys(prevTimeSpentOnDay).some(
            (k) => prevTimeSpentOnDay[k] !== currTimeSpentOnDay[k],
          )))
    ) {
      this._stateService.updateSpent(currentResult.timeSpentOnDay);
    }

    if (
      (!this._previousParseResult && currentResult.timeEstimate !== null) ||
      (this._previousParseResult &&
        this._previousParseResult.timeEstimate !== currentResult.timeEstimate)
    ) {
      this._stateService.updateEstimate(currentResult.timeEstimate);
    }

    const dateChanged =
      !this._previousParseResult ||
      !this._datesEqual(this._previousParseResult.dueDate, currentResult.dueDate) ||
      this._previousParseResult.dueTime !== currentResult.dueTime;

    if (dateChanged) {
      this._stateService.updateDate(currentResult.dueDate, currentResult.dueTime);
    }

    if (
      !this._previousParseResult ||
      !this._arraysEqual(this._previousParseResult.attachments, currentResult.attachments)
    ) {
      this._stateService.updateAttachments(currentResult.attachments);
    }

    this._stateService.updatePreview(
      parsedTaskDraftToAddTaskPreview({
        draft: parseResult,
        projectTitleById: Object.fromEntries(allProjects.map((p) => [p.id, p.title])),
        tagTitleById: Object.fromEntries(allTags.map((t) => [t.id, t.title])),
      }),
    );

    // Store current result as previous for next comparison
    this._previousParseResult = currentResult;
  }

  resetPreviousResult(): void {
    this._parseRunId++;
    this._previousParseResult = null;
    this._stateService.clearPreview();
  }

  removeShortSyntaxFromInput(
    currentInput: string,
    type: 'tags' | 'date' | 'estimate' | 'urls',
    specificTag?: string,
  ): string {
    if (!currentInput) return currentInput;

    let cleanedInput = currentInput;

    switch (type) {
      case 'tags':
        if (specificTag) {
          // Remove specific tag (e.g., #tagname)
          const tagRegex = new RegExp(`\\s*#${specificTag}\\b`, 'gi');
          cleanedInput = cleanedInput.replace(tagRegex, '');
        } else {
          // Remove all tags (e.g., #tag1 #tag2)
          cleanedInput = cleanedInput.replace(/\s*#\w+/g, '');
        }
        break;

      case 'date':
        // Remove date and time syntax (e.g., @today @16:30 @2024-01-15)
        cleanedInput = cleanedInput.replace(/\s*@\S+/g, '');
        break;

      case 'estimate':
        // Remove estimate syntax (e.g., t30m, 1h, 30m/1h, t1.5h)
        cleanedInput = cleanedInput.replace(
          new RegExp(SHORT_SYNTAX_TIME_REG_EX.source, 'gi'),
          ' ',
        );
        break;

      case 'urls':
        // Remove URL syntax (e.g., https://example.com www.example.com file:///path)
        cleanedInput = cleanedInput.replace(
          /(?:(?:https?|file):\/\/\S+|www\.\S+?)(?=\s|$)/gi,
          '',
        );
        break;
    }

    // Clean up extra whitespace
    return cleanedInput.replace(/\s+/g, ' ').trim();
  }
}
