import { TASK_LIMITS, type CreateTaskInput } from '@jobpilot/shared';
import { InMemoryJobRepository } from '../../../../../test/fakes/in-memory-job.repository';
import { InMemoryTaskRepository } from '../../../../../test/fakes/in-memory-task.repository';
import { CreateTaskUseCase } from './create-task.use-case';
import { DeleteTaskUseCase } from './delete-task.use-case';
import { ListTasksUseCase } from './list-tasks.use-case';
import { UpdateTaskUseCase } from './update-task.use-case';

const TIME = '2026-12-20T03:00:00.000Z';
const todo: CreateTaskInput = { kind: 'TODO', title: 'Send portfolio', dueAt: null };
const interview: CreateTaskInput = { kind: 'INTERVIEW', title: 'Video call', dueAt: TIME };
const notFound = { code: 'NOT_FOUND', status: 404 };

async function setup() {
  const jobs = new InMemoryJobRepository();
  const tasks = new InMemoryTaskRepository(jobs);
  const job = await jobs.create({
    userId: 'u1',
    company: 'Acme',
    title: 'Dev',
    description: 'd',
    url: null,
    location: null,
    salary: null,
    status: 'SAVED',
    appliedAt: null,
  });
  return {
    jobId: job.id,
    create: new CreateTaskUseCase(jobs, tasks),
    list: new ListTasksUseCase(tasks),
    update: new UpdateTaskUseCase(tasks),
    remove: new DeleteTaskUseCase(tasks),
  };
}

describe('task use cases', () => {
  it('lists to-dos and interviews by date with their job', async () => {
    const { create, list, jobId } = await setup();
    await create.execute('u1', jobId, todo);
    await create.execute('u1', jobId, interview);
    expect(await list.execute('u1')).toEqual([
      {
        id: 't-2',
        kind: 'INTERVIEW',
        title: 'Video call',
        dueAt: TIME,
        done: false,
        job: { id: jobId, company: 'Acme', title: 'Dev' },
      },
      expect.objectContaining({ kind: 'TODO', dueAt: null }),
    ]);
  });

  it('changes only the given fields', async () => {
    const { create, update, jobId } = await setup();
    const { id } = await create.execute('u1', jobId, { ...todo, dueAt: TIME });
    expect(await update.execute('u1', id, { done: true })).toMatchObject({
      title: 'Send portfolio',
      dueAt: TIME,
      done: true,
    });
    expect(await update.execute('u1', id, { dueAt: null })).toMatchObject({ dueAt: null });
  });

  it('never leaves an interview without a time', async () => {
    const { create, update, jobId } = await setup();
    const invalid = { code: 'VALIDATION_ERROR', status: 400 };
    await expect(create.execute('u1', jobId, { ...interview, dueAt: null })).rejects.toMatchObject(
      invalid,
    );
    const { id } = await create.execute('u1', jobId, interview);
    await expect(update.execute('u1', id, { dueAt: null })).rejects.toMatchObject(invalid);
  });

  it('limits how many a job can have', async () => {
    const { create, jobId } = await setup();
    for (let i = 0; i < TASK_LIMITS.perJob; i++) await create.execute('u1', jobId, todo);
    await expect(create.execute('u1', jobId, todo)).rejects.toMatchObject({ status: 400 });
  });

  it('hides the tasks and jobs of other users', async () => {
    const { create, list, update, remove, jobId } = await setup();
    const { id } = await create.execute('u1', jobId, todo);
    expect(await list.execute('u2')).toEqual([]);
    await expect(create.execute('u2', jobId, todo)).rejects.toMatchObject({
      code: 'JOB_NOT_FOUND',
    });
    await expect(update.execute('u2', id, { done: true })).rejects.toMatchObject(notFound);
    await expect(remove.execute('u2', id)).rejects.toMatchObject(notFound);
  });

  it('deletes once', async () => {
    const { create, list, remove, jobId } = await setup();
    const { id } = await create.execute('u1', jobId, todo);
    await remove.execute('u1', id);
    expect(await list.execute('u1')).toEqual([]);
    await expect(remove.execute('u1', id)).rejects.toMatchObject(notFound);
  });
});
