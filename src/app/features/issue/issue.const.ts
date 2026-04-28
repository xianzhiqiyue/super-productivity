import { BuiltInIssueProviderKey } from './issue.model';
import { T } from '../../t.const';

export const DELAY_BEFORE_ISSUE_POLLING = 8000;

export const CALDAV_TYPE: BuiltInIssueProviderKey = 'CALDAV';
export const ICAL_TYPE: BuiltInIssueProviderKey = 'ICAL';

export const ISSUE_PROVIDER_ICON_MAP: Partial<Record<BuiltInIssueProviderKey, string>> = {
  [CALDAV_TYPE]: 'caldav',
  [ICAL_TYPE]: 'calendar',
} as const;

export const ISSUE_PROVIDER_HUMANIZED: Partial<Record<BuiltInIssueProviderKey, string>> =
  {
    [CALDAV_TYPE]: 'CalDAV',
    [ICAL_TYPE]: 'Calendar',
  } as const;

export const DEFAULT_ISSUE_STRS: { ISSUE_STR: string; ISSUES_STR: string } = {
  ISSUE_STR: T.F.ISSUE.DEFAULT.ISSUE_STR,
  ISSUES_STR: T.F.ISSUE.DEFAULT.ISSUES_STR,
} as const;

export const ISSUE_STR_MAP: Partial<
  Record<BuiltInIssueProviderKey, { ISSUE_STR: string; ISSUES_STR: string }>
> = {
  [CALDAV_TYPE]: DEFAULT_ISSUE_STRS,
  [ICAL_TYPE]: {
    ISSUE_STR: T.F.CALENDARS.EVENT_STRINGS.EVENT_STR,
    ISSUES_STR: T.F.CALENDARS.EVENT_STRINGS.EVENTS_STR,
  },
} as const;
