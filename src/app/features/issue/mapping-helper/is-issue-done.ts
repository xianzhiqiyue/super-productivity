import { SearchResultItem } from '../issue.model';

const ISSUE_DONE_STATE_NAME_GUESSES = ['closed', 'done', 'completed', 'resolved'];

export const isIssueDone = (searchResultItem: SearchResultItem): boolean => {
  if (searchResultItem.issueType === 'CALDAV') {
    return false;
  }

  const issueData = searchResultItem.issueData as {
    state?: string;
    status?: string | { name?: string };
  };
  const stateOrStatus =
    issueData?.state ??
    (typeof issueData?.status === 'string' ? issueData.status : issueData?.status?.name);

  return typeof stateOrStatus === 'string'
    ? ISSUE_DONE_STATE_NAME_GUESSES.includes(stateOrStatus.toLowerCase())
    : false;
};
