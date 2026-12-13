import { planMove, type CardPosition } from './plan-move';

const NOW = new Date('2026-12-01T00:00:00Z');
const saved = { status: 'SAVED', position: 5, appliedAt: null } as const;
const column: CardPosition[] = [
  { id: 'a', position: 1 },
  { id: 'b', position: 2 },
  { id: 'c', position: 3 },
];

const position = (target: { beforeId?: string; afterId?: string }, cards = column) =>
  planMove(saved, cards, { status: 'APPLIED', ...target }, NOW)?.position;

describe('planMove', () => {
  it('computes the position from the neighbours', () => {
    expect(position({ afterId: 'a', beforeId: 'b' })).toBe(1.5);
    expect(position({ beforeId: 'a' })).toBe(0);
    expect(position({ afterId: 'c' })).toBe(4);
    expect(position({}, [])).toBe(0);
  });

  it('puts the card on top when no neighbour is given', () => {
    expect(position({})).toBe(0);
  });

  it('finds the other neighbour itself when only one is given', () => {
    expect(position({ afterId: 'a' })).toBe(1.5);
    expect(position({ beforeId: 'c' })).toBe(2.5);
  });

  it('returns null when the neighbour is not in the column', () => {
    expect(position({ afterId: 'gone' })).toBeUndefined();
    expect(planMove(saved, column, { status: 'APPLIED', beforeId: 'gone' }, NOW)).toBeNull();
  });

  it('renumbers the column when two cards share a position', () => {
    const tied = [
      { id: 'a', position: 0 },
      { id: 'b', position: 0 },
      { id: 'c', position: 9 },
    ];
    expect(planMove(saved, tied, { status: 'APPLIED', afterId: 'a' }, NOW)).toMatchObject({
      position: 1,
      renumbered: [
        { id: 'b', position: 2 },
        { id: 'c', position: 3 },
      ],
    });
  });

  it('keeps the right order after hundreds of drops into the same gap', () => {
    let cards: CardPosition[] = [
      { id: 'top', position: 0 },
      { id: 'bottom', position: 1 },
    ];
    for (let i = 0; i < 300; i++) {
      const plan = planMove(saved, cards, { status: 'APPLIED', afterId: 'top' }, NOW);
      if (!plan) throw new Error('expected a plan');
      const updates = new Map(plan.renumbered.map((c) => [c.id, c.position]));
      cards = cards.map((c) => ({ id: c.id, position: updates.get(c.id) ?? c.position }));
      cards.push({ id: `n${i}`, position: plan.position });
      cards.sort((x, y) => x.position - y.position);
    }
    const newestFirst = Array.from({ length: 300 }, (_, i) => `n${299 - i}`);
    expect(cards.map((c) => c.id)).toEqual(['top', ...newestFirst, 'bottom']);
    expect(new Set(cards.map((c) => c.position)).size).toBe(302);
  });

  it('sets appliedAt on the first move to APPLIED and never overwrites it', () => {
    const earlier = new Date('2026-11-01T00:00:00Z');
    const move = (appliedAt: Date | null, status: 'APPLIED' | 'SAVED') =>
      planMove({ ...saved, appliedAt }, [], { status }, NOW)?.appliedAt;
    expect(move(null, 'APPLIED')).toBe(NOW);
    expect(move(earlier, 'APPLIED')).toBe(earlier);
    expect(move(earlier, 'SAVED')).toBe(earlier);
  });

  it('leaves the card in place when neither the status nor a neighbour changes', () => {
    expect(planMove(saved, column, { status: 'SAVED' }, NOW)?.position).toBe(5);
  });
});
