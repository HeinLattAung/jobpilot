import type { JobStatus, MoveJobInput } from '@jobpilot/shared';
import type { Job } from '../entities/job';

export interface CardPosition {
  id: string;
  position: number;
}

export interface MovePlan {
  status: JobStatus;
  position: number;
  appliedAt: Date | null;
  /** New positions for other cards. Only filled when there was no room left between two cards. */
  renumbered: CardPosition[];
}

/**
 * Works out what a move changes. `column` is the target column in board order, without the moved
 * card. Returns null when `afterId` or `beforeId` is not in that column (the client's board is old).
 */
export function planMove(
  job: Pick<Job, 'status' | 'position' | 'appliedAt'>,
  column: CardPosition[],
  { status, beforeId, afterId }: MoveJobInput,
  now: Date,
): MovePlan | null {
  const appliedAt = job.appliedAt ?? (status === 'APPLIED' ? now : null);
  if (status === job.status && !beforeId && !afterId) {
    return { status, position: job.position, appliedAt, renumbered: [] };
  }

  const index = findIndex(column, beforeId, afterId);
  if (index === null) return null;

  const position = positionAt(column, index);
  if (position !== null) return { status, position, appliedAt, renumbered: [] };

  const renumbered = column
    .map((card, i) => ({ id: card.id, position: i < index ? i : i + 1 }))
    .filter((card, i) => card.position !== column[i]?.position);
  return { status, position: index, appliedAt, renumbered };
}

function findIndex(column: CardPosition[], beforeId?: string, afterId?: string): number | null {
  const anchor = afterId ?? beforeId;
  if (!anchor) return 0;
  const anchorIndex = column.findIndex((card) => card.id === anchor);
  if (anchorIndex === -1) return null;
  return afterId ? anchorIndex + 1 : anchorIndex;
}

/** Returns null when no number fits between the neighbours (equal, or halved too many times). */
function positionAt(column: CardPosition[], index: number): number | null {
  const above = column[index - 1]?.position;
  const below = column[index]?.position;
  if (above === undefined) return below === undefined ? 0 : below - 1;
  if (below === undefined) return above + 1;
  const middle = (above + below) / 2;
  return middle > above && middle < below ? middle : null;
}
