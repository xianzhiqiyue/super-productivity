import { inject, Injectable } from '@angular/core';
import { IssueService } from '../issue/issue.service';
import { IssueProviderKey } from '../issue/issue.model';
import { CalendarIntegrationService } from './calendar-integration.service';
import { HiddenCalendarEventsService } from './hidden-calendar-events.service';
import { SnackService } from '../../core/snack/snack.service';
import { T } from '../../t.const';
import { ScheduleFromCalendarEvent } from '../schedule/schedule.model';
import { IS_ELECTRON } from '../../app.constants';

@Injectable({
  providedIn: 'root',
})
export class CalendarEventActionsService {
  private _issueService = inject(IssueService);
  private _calendarIntegrationService = inject(CalendarIntegrationService);
  private _hiddenEventsService = inject(HiddenCalendarEventsService);
  private _snackService = inject(SnackService);

  isPluginEvent(_calEv: ScheduleFromCalendarEvent): boolean {
    return false;
  }

  hasEventUrl(calEv: ScheduleFromCalendarEvent): boolean {
    return !!calEv.url;
  }

  async openEventLink(calEv: ScheduleFromCalendarEvent): Promise<void> {
    if (calEv.url) {
      this._openUrl(calEv.url);
    }
  }

  createAsTask(calEv: ScheduleFromCalendarEvent): void {
    this._issueService.addTaskFromIssue({
      issueDataReduced: calEv,
      issueProviderId: calEv.calProviderId,
      issueProviderKey: calEv.issueProviderKey as IssueProviderKey,
      isForceDefaultProject: true,
    });
  }

  hideForever(calEv: ScheduleFromCalendarEvent): void {
    this._hiddenEventsService.hideEvent(calEv);
    this._snackService.open({ type: 'SUCCESS', msg: T.F.CALENDARS.S.EVENT_HIDDEN });
  }

  async deleteEvent(_calEv: ScheduleFromCalendarEvent): Promise<void> {
    return;
  }

  async reschedule(_calEv: ScheduleFromCalendarEvent): Promise<void> {
    return;
  }

  private _openUrl(url: string): void {
    if (!/^https?:\/\//i.test(url)) {
      return;
    }
    if (IS_ELECTRON) {
      window.ea.openExternalUrl(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
