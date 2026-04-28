import { CaldavIssue, CaldavIssueReduced } from './providers/caldav/caldav-issue.model';
import { CaldavCfg } from './providers/caldav/caldav.model';
import { EntityState } from '@ngrx/entity';
import {
  CalendarProviderCfg,
  ICalIssue,
  ICalIssueReduced,
} from './providers/calendar/calendar.model';

type LegacyIssueProviderCfg = BaseIssueProviderCfg & Record<string, any>;
type LegacyIssueData = {
  id?: string | number;
  subtasks?: { id: string | number }[];
} & Record<string, any>;
type LegacyIssueDataReduced = {
  id?: string | number;
  subtasks?: { id: string | number }[];
} & Record<string, any>;

export interface BaseIssueProviderCfg {
  isEnabled: boolean;
}

// Active built-in issue provider keys retained in this fork.
export type BuiltInIssueProviderKey = 'CALDAV' | 'ICAL';

// Old provider keys are data-compatibility only. They are intentionally not valid
// IssueProviderKey values anymore, so new runtime flows cannot register or create them.
export type LegacyIssueProviderKey =
  | 'JIRA'
  | 'GITLAB'
  | 'GITHUB'
  | 'CLICKUP'
  | 'OPEN_PROJECT'
  | 'GITEA'
  | 'TRELLO'
  | 'REDMINE'
  | 'LINEAR'
  | 'AZURE_DEVOPS'
  | 'NEXTCLOUD_DECK'
  | `plugin:${string}`;

export type IssueProviderKey = BuiltInIssueProviderKey;
export type IssueProviderKeyOrLegacy = IssueProviderKey | LegacyIssueProviderKey;

const BUILT_IN_KEYS: ReadonlySet<string> = new Set<BuiltInIssueProviderKey>([
  'CALDAV',
  'ICAL',
]);

export const isValidIssueProviderKey = (key: string): key is IssueProviderKey => {
  return BUILT_IN_KEYS.has(key);
};

export const isLegacyIssueProviderKey = (
  key: string | null | undefined,
): key is LegacyIssueProviderKey => {
  return (
    key === 'JIRA' ||
    key === 'GITLAB' ||
    key === 'GITHUB' ||
    key === 'CLICKUP' ||
    key === 'OPEN_PROJECT' ||
    key === 'GITEA' ||
    key === 'TRELLO' ||
    key === 'REDMINE' ||
    key === 'LINEAR' ||
    key === 'AZURE_DEVOPS' ||
    key === 'NEXTCLOUD_DECK' ||
    key?.startsWith('plugin:') === true
  );
};

export type IssueIntegrationCfg =
  | CaldavCfg
  | CalendarProviderCfg
  | LegacyIssueProviderCfg;

export enum IssueLocalState {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export interface IssueIntegrationCfgs {
  // Legacy external provider keys remain optional only for old data import/backup compatibility.
  JIRA?: LegacyIssueProviderCfg;
  GITLAB?: LegacyIssueProviderCfg;
  CALDAV?: CaldavCfg;
  CALENDAR?: CalendarProviderCfg;
  OPEN_PROJECT?: LegacyIssueProviderCfg;
  TRELLO?: LegacyIssueProviderCfg;
  GITEA?: LegacyIssueProviderCfg;
  REDMINE?: LegacyIssueProviderCfg;
  LINEAR?: LegacyIssueProviderCfg;
  AZURE_DEVOPS?: LegacyIssueProviderCfg;
  NEXTCLOUD_DECK?: LegacyIssueProviderCfg;
}

export type IssueData = CaldavIssue | ICalIssue | LegacyIssueData;

export type IssueDataReduced =
  | CaldavIssueReduced
  | ICalIssueReduced
  | LegacyIssueDataReduced;

export type IssueDataReducedMap = {
  [K in IssueProviderKey]: K extends 'CALDAV'
    ? CaldavIssueReduced
    : K extends 'ICAL'
      ? ICalIssueReduced
      : LegacyIssueDataReduced;
};

// TODO: add issue model to the IssueDataReducedMap

export interface SearchResultItem<
  T extends keyof IssueDataReducedMap = keyof IssueDataReducedMap,
> {
  title: string;
  issueType: T;
  issueData: IssueDataReducedMap[T];
  titleHighlighted?: string;
}

export interface SearchResultItemWithProviderId extends SearchResultItem {
  issueProviderId: string;
}

// ISSUE PROVIDER MODEL
// --------------------

export interface IssueProviderState extends EntityState<IssueProvider> {
  ids: string[];
  // additional entities state properties
}

// export type IssueProviderState = EntityState<IssueProvider>;

export interface IssueProviderBase extends BaseIssueProviderCfg {
  id: string;
  isEnabled: boolean;
  issueProviderKey: IssueProviderKeyOrLegacy;
  defaultProjectId?: string | null | false;
  pinnedSearch?: string | null;
  // delete at some point in the future
  migratedFromProjectId?: string;
  isIntegratedAddTaskBar?: boolean;
  defaultTagIds?: string[];
  defaultNote?: string | null;
}

export interface IssueProviderLegacy extends IssueProviderBase, LegacyIssueProviderCfg {
  issueProviderKey: LegacyIssueProviderKey;
}

export interface IssueProviderCaldav extends IssueProviderBase, CaldavCfg {
  issueProviderKey: 'CALDAV';
}

export interface IssueProviderCalendar extends IssueProviderBase, CalendarProviderCfg {
  issueProviderKey: 'ICAL';
}

export type ActiveIssueProvider = IssueProviderCaldav | IssueProviderCalendar;

export type IssueProvider = ActiveIssueProvider | IssueProviderLegacy;

export type IssueProviderTypeMap<T extends IssueProviderKeyOrLegacy> = T extends 'CALDAV'
  ? IssueProviderCaldav
  : T extends 'ICAL'
    ? IssueProviderCalendar
    : IssueProviderLegacy;
