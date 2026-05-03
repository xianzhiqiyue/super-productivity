import { TaskDetailTargetPanel } from '../task.model';

describe('Task row click contract', () => {
  let selectedTaskId: string | null;
  let selectedTargetPanel: TaskDetailTargetPanel | undefined;
  let setSelectedIdCallCount: number;

  const mockTaskService = {
    setSelectedId: (
      id: string | null,
      targetPanel: TaskDetailTargetPanel = TaskDetailTargetPanel.Default,
    ): void => {
      setSelectedIdCallCount++;
      selectedTaskId = id;
      selectedTargetPanel = targetPanel;
    },
  };

  const openTaskDetailFromRow = (targetEl: HTMLElement): void => {
    if (targetEl.closest('button, a, input, textarea, select, mat-menu')) {
      return;
    }
    if (selectedTaskId !== 'task-1') {
      mockTaskService.setSelectedId('task-1');
    }
  };

  const stopRowOpen = (ev: Pick<MouseEvent, 'stopPropagation'>): void => {
    ev.stopPropagation();
  };

  beforeEach(() => {
    selectedTaskId = null;
    selectedTargetPanel = undefined;
    setSelectedIdCallCount = 0;
  });

  it('selects task when row body is clicked', () => {
    const rowBody = document.createElement('div');

    openTaskDetailFromRow(rowBody);

    expect(selectedTaskId).toBe('task-1');
    expect(selectedTargetPanel).toBe(TaskDetailTargetPanel.Default);
  });

  it('does not select task when an interactive child is clicked', () => {
    const rowBody = document.createElement('div');
    const button = document.createElement('button');
    rowBody.appendChild(button);

    openTaskDetailFromRow(button);

    expect(selectedTaskId).toBeNull();
  });

  it('selects task when a readonly title is clicked', () => {
    const taskTitle = document.createElement('task-title');
    const titleText = document.createElement('span');
    taskTitle.appendChild(titleText);

    openTaskDetailFromRow(titleText);

    expect(selectedTaskId).toBe('task-1');
    expect(selectedTargetPanel).toBe(TaskDetailTargetPanel.Default);
  });

  it('does not toggle a selected task off when its row is clicked again', () => {
    const rowBody = document.createElement('div');
    selectedTaskId = 'task-1';

    openTaskDetailFromRow(rowBody);

    expect(selectedTaskId).toBe('task-1');
    expect(setSelectedIdCallCount).toBe(0);
  });

  it('stops propagation for row action buttons', () => {
    const ev = jasmine.createSpyObj<MouseEvent>('MouseEvent', ['stopPropagation']);

    stopRowOpen(ev);

    expect(ev.stopPropagation).toHaveBeenCalled();
  });
});
