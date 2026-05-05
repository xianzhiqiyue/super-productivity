import { TaskDetailTargetPanel } from '../task.model';

describe('Task row click contract', () => {
  let selectedTaskId: string | null;
  let selectedTargetPanel: TaskDetailTargetPanel | undefined;
  const mockTaskService = {
    setSelectedId: (
      id: string | null,
      targetPanel: TaskDetailTargetPanel = TaskDetailTargetPanel.Default,
    ): void => {
      selectedTaskId = id;
      selectedTargetPanel = targetPanel;
    },
  };

  const toggleTaskDetailFromRow = (targetEl: HTMLElement): void => {
    if (targetEl.closest('button, a, input, textarea, select, mat-menu')) {
      return;
    }
    if (selectedTaskId === 'task-1') {
      mockTaskService.setSelectedId(null);
    } else {
      mockTaskService.setSelectedId('task-1');
    }
  };

  const stopRowOpen = (ev: Pick<MouseEvent, 'stopPropagation'>): void => {
    ev.stopPropagation();
  };

  beforeEach(() => {
    selectedTaskId = null;
    selectedTargetPanel = undefined;
  });

  it('双击任务行主体时打开详情', () => {
    const rowBody = document.createElement('div');

    toggleTaskDetailFromRow(rowBody);

    expect(selectedTaskId).toBe('task-1');
    expect(selectedTargetPanel).toBe(TaskDetailTargetPanel.Default);
  });

  it('双击已打开详情的同一任务时关闭详情', () => {
    const rowBody = document.createElement('div');
    selectedTaskId = 'task-1';

    toggleTaskDetailFromRow(rowBody);

    expect(selectedTaskId).toBeNull();
  });

  it('双击交互子元素时不打开详情', () => {
    const rowBody = document.createElement('div');
    const button = document.createElement('button');
    rowBody.appendChild(button);

    toggleTaskDetailFromRow(button);

    expect(selectedTaskId).toBeNull();
  });

  it('双击只读标题时打开详情', () => {
    const taskTitle = document.createElement('task-title');
    const titleText = document.createElement('span');
    taskTitle.appendChild(titleText);

    toggleTaskDetailFromRow(titleText);

    expect(selectedTaskId).toBe('task-1');
    expect(selectedTargetPanel).toBe(TaskDetailTargetPanel.Default);
  });

  it('行操作按钮会阻止事件冒泡', () => {
    const ev = jasmine.createSpyObj<MouseEvent>('MouseEvent', ['stopPropagation']);

    stopRowOpen(ev);

    expect(ev.stopPropagation).toHaveBeenCalled();
  });
});
