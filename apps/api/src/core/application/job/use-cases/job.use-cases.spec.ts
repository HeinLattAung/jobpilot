import type { CreateJobInput } from '@jobpilot/shared';
import { InMemoryJobRepository } from '../../../../../test/fakes/in-memory-job.repository';
import { CreateJobUseCase } from './create-job.use-case';
import { DeleteJobUseCase } from './delete-job.use-case';
import { GetJobUseCase } from './get-job.use-case';
import { ListJobsUseCase } from './list-jobs.use-case';
import { MoveJobUseCase } from './move-job.use-case';
import { UpdateJobUseCase } from './update-job.use-case';

const input: CreateJobInput = { company: 'Acme', title: 'Dev', description: 'd'.repeat(100) };
const notFound = { code: 'JOB_NOT_FOUND', status: 404 };

function setup() {
  const jobs = new InMemoryJobRepository();
  const create = new CreateJobUseCase(jobs);
  return {
    add: (extra: Partial<CreateJobInput> = {}, userId = 'u1') =>
      create.execute(userId, { ...input, ...extra }),
    list: new ListJobsUseCase(jobs),
    get: new GetJobUseCase(jobs),
    update: new UpdateJobUseCase(jobs),
    move: new MoveJobUseCase(jobs),
    remove: new DeleteJobUseCase(jobs),
  };
}

describe('CreateJobUseCase', () => {
  it('saves to SAVED by default, with a first history entry and no applied date', async () => {
    const job = await setup().add();
    expect(job).toMatchObject({ status: 'SAVED', appliedAt: null, url: null, analysis: null });
    expect(job.history).toMatchObject([{ from: null, to: 'SAVED' }]);
    expect(job).not.toHaveProperty('userId');
  });

  it('sets appliedAt when the job is added as APPLIED', async () => {
    const job = await setup().add({ status: 'APPLIED' });
    expect(job.appliedAt).toEqual(expect.any(String));
  });
});

describe('ListJobsUseCase', () => {
  it('lists newest first without the long text fields', async () => {
    const { add, list } = setup();
    await add({ company: 'First' });
    await add({ company: 'Second' });
    const cards = await list.execute('u1', {});
    expect(cards.map((c) => c.company)).toEqual(['Second', 'First']);
    expect(cards[0]).not.toHaveProperty('description');
  });
});

describe('UpdateJobUseCase', () => {
  it('changes only the given fields and can clear optional ones', async () => {
    const { add, update } = setup();
    const { id } = await add({ location: 'Bangkok', salary: '45k' });
    const updated = await update.execute('u1', id, { notes: 'Call back', salary: null });
    expect(updated).toMatchObject({
      company: 'Acme',
      location: 'Bangkok',
      salary: null,
      notes: 'Call back',
    });
  });
});

describe('MoveJobUseCase', () => {
  it('changes the column, sets appliedAt once and records history', async () => {
    const { add, move } = setup();
    const { id } = await add();
    const applied = await move.execute('u1', id, { status: 'APPLIED' });
    expect(applied.appliedAt).not.toBeNull();

    const interview = await move.execute('u1', id, { status: 'INTERVIEW' });
    expect(interview.appliedAt).toBe(applied.appliedAt);
    expect(interview.history.map((h) => [h.from, h.to])).toEqual([
      ['APPLIED', 'INTERVIEW'],
      ['SAVED', 'APPLIED'],
      [null, 'SAVED'],
    ]);
  });

  it('reorders within a column without adding history', async () => {
    const { add, move, list } = setup();
    const a = await add({ company: 'A' });
    const b = await add({ company: 'B' });
    const c = await add({ company: 'C' });
    const moved = await move.execute('u1', c.id, {
      status: 'SAVED',
      afterId: b.id,
      beforeId: a.id,
    });
    expect(moved.history).toHaveLength(1);
    const order = (await list.execute('u1', {})).map((card) => card.company);
    expect(order).toEqual(['B', 'C', 'A']);
  });

  it('rejects a neighbour that is not in the target column and changes nothing', async () => {
    const { add, move, get } = setup();
    const a = await add();
    const b = await add();
    await expect(
      move.execute('u1', a.id, { status: 'OFFER', afterId: b.id }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR', status: 400 });
    await expect(get.execute('u1', a.id)).resolves.toMatchObject({ status: 'SAVED' });
  });
});

describe('DeleteJobUseCase', () => {
  it('deletes the job', async () => {
    const { add, remove, get } = setup();
    const { id } = await add();
    await remove.execute('u1', id);
    await expect(get.execute('u1', id)).rejects.toMatchObject(notFound);
  });
});

describe('ownership', () => {
  it("treats another user's job as not found everywhere", async () => {
    const { add, list, get, update, move, remove } = setup();
    const { id } = await add({}, 'owner');
    await expect(list.execute('u1', {})).resolves.toEqual([]);
    await expect(get.execute('u1', id)).rejects.toMatchObject(notFound);
    await expect(update.execute('u1', id, { notes: 'x' })).rejects.toMatchObject(notFound);
    await expect(move.execute('u1', id, { status: 'OFFER' })).rejects.toMatchObject(notFound);
    await expect(remove.execute('u1', id)).rejects.toMatchObject(notFound);
    await expect(get.execute('owner', id)).resolves.toMatchObject({ notes: null, status: 'SAVED' });
  });

  it("cannot place a card next to another user's card", async () => {
    const { add, move } = setup();
    const mine = await add();
    const theirs = await add({}, 'other');
    await expect(
      move.execute('u1', mine.id, { status: 'SAVED', afterId: theirs.id }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
