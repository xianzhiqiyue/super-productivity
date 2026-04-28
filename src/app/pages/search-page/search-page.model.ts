import { Project } from '../../features/project/project.model';
import { Tag } from '../../features/tag/tag.model';
import { TimeSpentOnDay } from '../../features/tasks/task.model';

export interface SearchItem {
  id: string;
  title: string;
  taskNotes: string;

  // for the navigation
  projectId: string | null;
  parentId: string | null;
  /** Parent task title when this is a sub-task (for breadcrumb display) */
  parentTitle: string | null;
  timeSpentOnDay: TimeSpentOnDay;
  created: number;
  tagId: string;
  // NOTE: probably faster this way round
  isArchiveTask: boolean;

  // for the icons
  ctx: Tag | Project;
  // Pre-computed lowercase of title + notes for efficient filtering
  searchText: string;
  titleHighlighted?: string;
}

export interface SearchQueryParams {
  focusItem: string;
  dateStr?: string;
  isInBacklog?: boolean;
}
