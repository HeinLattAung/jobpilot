import { describe, expect, it } from 'vitest';
import { applyMove, dropTarget, filterJobs, toColumns } from '@/lib/board';
import { makeJob } from './job-factory';

const jobs = [
  makeJob({ id: 'b', position: 2, company: 'Beta' }),
  makeJob({ id: 'a', position: 1, company: 'Acme' }),
  makeJob({ id: 'c', position: 3, company: 'Cobalt', title: 'Go Engineer' }),
  makeJob({ id: 'x', position: 5, status: 'APPLIED' }),
];

describe('board helpers', () => {
  it('groups cards by column in board order', () => {
    const columns = toColumns(jobs);
    expect(columns.SAVED).toEqual(['a', 'b', 'c']);
    expect(columns.APPLIED).toEqual(['x']);
    expect(columns.OFFER).toEqual([]);
  });

  it('searches company and title', () => {
    expect(filterJobs(jobs, ' GO ').map((job) => job.id)).toEqual(['c']);
    expect(filterJobs(jobs, 'beta').map((job) => job.id)).toEqual(['b']);
    expect(filterJobs(jobs, '')).toHaveLength(4);
  });

  it('describes a drop by its neighbours', () => {
    const columns = { ...toColumns(jobs), SAVED: ['a', 'x', 'b', 'c'], APPLIED: [] };
    expect(dropTarget(columns, 'x')).toEqual({ status: 'SAVED', afterId: 'a', beforeId: 'b' });
    expect(dropTarget(columns, 'a')).toEqual({ status: 'SAVED', beforeId: 'x' });
  });

  it.each([
    ['between two cards', { afterId: 'a', beforeId: 'b' }, ['a', 'x', 'b', 'c']],
    ['below a card', { afterId: 'c' }, ['a', 'b', 'c', 'x']],
    ['above a card', { beforeId: 'a' }, ['x', 'a', 'b', 'c']],
    ['nowhere special', {}, ['x', 'a', 'b', 'c']],
  ])('places a card %s', (_, neighbours, expected) => {
    const moved = applyMove(jobs, 'x', { status: 'SAVED', ...neighbours });
    expect(toColumns(moved).SAVED).toEqual(expected);
  });

  it('sets the applied date once', () => {
    const first = applyMove(jobs, 'a', { status: 'APPLIED' }).find((job) => job.id === 'a');
    expect(first?.appliedAt).not.toBeNull();
    const earlier = [makeJob({ id: 'z', appliedAt: '2026-01-01T00:00:00.000Z' })];
    expect(applyMove(earlier, 'z', { status: 'APPLIED' })[0]?.appliedAt).toBe(
      '2026-01-01T00:00:00.000Z',
    );
  });
});
