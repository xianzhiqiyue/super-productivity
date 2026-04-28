import { IssueData } from '../issue.model';

export enum IssueFieldType {
  TEXT = 'TEXT',
  MARKDOWN = 'MARKDOWN',
  CUSTOM = 'CUSTOM',
  URL = 'URL',
  DATE = 'DATE',
  TIME = 'TIME',
  CHIPS = 'CHIPS',
}

export interface IssueFieldConfig<T = IssueData> {
  label: string;
  value: keyof T | ((issue: T) => unknown);
  type?: IssueFieldType;
  isVisible?: (issue: T) => boolean;
  customType?: string;
  customTemplate?: string;
}

export interface IssueCommentConfig<T = IssueData> {
  value: keyof T | ((issue: T) => unknown);
  author?: keyof T | ((comment: unknown) => unknown);
  body?: keyof T | ((comment: unknown) => unknown);
  created?: keyof T | ((comment: unknown) => unknown);
}

export interface IssueContentConfig<T = IssueData> {
  issueType: string;
  fields: IssueFieldConfig<T>[];
  comments?: IssueCommentConfig<T>;
}
