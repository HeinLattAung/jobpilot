import type { TaskKind } from '@jobpilot/shared';

export interface NewTask {
  kind: TaskKind;
  title: string;
  dueAt: Date | null;
}

export interface Task extends NewTask {
  id: string;
  done: boolean;
  job: { id: string; company: string; title: string };
}

/** Fields left undefined stay as they are. */
export type TaskChanges = Partial<Pick<Task, 'title' | 'dueAt' | 'done'>>;
