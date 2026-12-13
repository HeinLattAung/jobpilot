'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  closestCenter,
  type ClientRect,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragOverEvent,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { JOB_STATUSES, type JobCard as Job, type JobStatus } from '@jobpilot/shared';
import { useMoveJob } from '@/hooks/useMoveJob';
import { dropTarget, toColumns, type Columns } from '@/lib/board';
import { STATUS_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';
import { JobCard } from './JobCard';
import { KanbanColumn } from './KanbanColumn';

interface Drag {
  id: string;
  /** The card order while dragging; the board shows this instead of the saved order. */
  columns: Columns;
}

const COLUMN_PADDING = 8;

const isStatus = (id: string): id is JobStatus => (JOB_STATUSES as string[]).includes(id);

const columnOf = (columns: Columns, id: string): JobStatus | undefined =>
  isStatus(id) ? id : JOB_STATUSES.find((status) => columns[status].includes(id));

/** The column at a horizontal position, so a card can also be dropped below a short column. */
function columnAt(x: number, rects: { get(id: string): ClientRect | undefined }) {
  return JOB_STATUSES.find((status) => {
    const rect = rects.get(status);
    return rect && x >= rect.left && x <= rect.right;
  });
}

/** `jobs` are the cards to show; they can be a search result. */
export function KanbanBoard({ jobs }: { jobs: Job[] }) {
  const move = useMoveJob();
  const [drag, setDrag] = useState<Drag | null>(null);
  const saved = useMemo(() => toColumns(jobs), [jobs]);
  const byId = useMemo(() => new Map(jobs.map((job) => [job.id, job])), [jobs]);
  const columns = drag?.columns ?? saved;
  const dragged = drag && byId.get(drag.id);

  // The keyboard sensor keeps the functions it started with, so it reads the order from a ref.
  const latestColumns = useRef(columns);
  useEffect(() => {
    latestColumns.current = columns;
  }, [columns]);

  /** Left and right go to the next column, also an empty one; up and down to the next card. */
  const coordinateGetter: KeyboardCoordinateGetter = (
    event,
    { active, currentCoordinates, context: { droppableRects } },
  ) => {
    const order = latestColumns.current;
    const status = columnOf(order, String(active));
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.code];
    if (!status || !step) return undefined;
    event.preventDefault();
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      const rect = droppableRects.get(JOB_STATUSES[JOB_STATUSES.indexOf(status) + step] ?? '');
      return rect && { x: rect.left + COLUMN_PADDING, y: currentCoordinates.y };
    }
    const rect = droppableRects.get(
      order[status][order[status].indexOf(String(active)) + step] ?? '',
    );
    return rect && { x: currentCoordinates.x, y: rect.top };
  };

  const sensors = useSensors(
    // A short move or hold separates dragging from clicking and from scrolling.
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter,
      // Enter is left out, because it opens the job.
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  );

  /** Finds the column under the pointer (or the card, with the keyboard), then its nearest card. */
  const collisionDetection: CollisionDetection = (args) => {
    const { collisionRect, pointerCoordinates, droppableRects } = args;
    const x = pointerCoordinates?.x ?? collisionRect.left + collisionRect.width / 2;
    const status = columnAt(x, droppableRects);
    if (!status) return [];
    const cards = args.droppableContainers.filter(({ id }) => columns[status].includes(String(id)));
    const nearest = closestCenter({ ...args, droppableContainers: cards });
    return nearest.length > 0 ? nearest : [{ id: status }];
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || !drag) return;
    const id = String(active.id);
    const overId = String(over.id);
    const from = columnOf(drag.columns, id);
    const to = columnOf(drag.columns, overId);
    if (!from || !to || overId === id) return;

    const target = drag.columns[to];
    if (from === to) {
      if (isStatus(overId)) return;
      const reordered = arrayMove(target, target.indexOf(id), target.indexOf(overId));
      setDrag({ id, columns: { ...drag.columns, [to]: reordered } });
      return;
    }
    const overIndex = target.indexOf(overId);
    const overRect = over.rect;
    const activeRect = active.rect.current.translated;
    const below =
      activeRect !== null &&
      activeRect.top + activeRect.height / 2 > overRect.top + overRect.height / 2;
    const index = overIndex === -1 ? target.length : overIndex + (below ? 1 : 0);
    setDrag({
      id,
      columns: {
        ...drag.columns,
        [from]: drag.columns[from].filter((cardId) => cardId !== id),
        [to]: [...target.slice(0, index), id, ...target.slice(index)],
      },
    });
  };

  const onDragEnd = () => {
    if (!drag) return;
    setDrag(null);
    const job = byId.get(drag.id);
    const target = dropTarget(drag.columns, drag.id);
    if (!job || !target) return;
    const unchanged = drag.columns[target.status].join() === saved[target.status].join();
    if (!unchanged) move(job, target);
  };

  const describe = (id: string | number) => byId.get(String(id))?.title ?? 'The card';
  const place = (overId: string | number | undefined) => {
    const status = overId === undefined ? undefined : columnOf(columns, String(overId));
    return status ? STATUS_LABELS[status] : 'no column';
  };

  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={({ active }) => setDrag({ id: String(active.id), columns: saved })}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDrag(null)}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Press Enter to open the job. To move it, press Space, use the arrow keys, and press Space again to drop it or Escape to cancel.',
        },
        announcements: {
          onDragStart: ({ active }) => `Picked up ${describe(active.id)}.`,
          onDragOver: ({ active, over }) => `${describe(active.id)} is over ${place(over?.id)}.`,
          onDragEnd: ({ active, over }) =>
            `${describe(active.id)} was dropped in ${place(over?.id)}.`,
          onDragCancel: ({ active }) => `Moving ${describe(active.id)} was cancelled.`,
        },
      }}
    >
      <div
        className={cn(
          '-mx-4 flex gap-3 overflow-x-auto xl:gap-4 px-4 pb-4 md:mx-0 md:min-h-[calc(100dvh-16rem)] md:px-0',
          // Snapping would pull the board back while a drag scrolls it sideways.
          !drag && 'snap-x snap-mandatory md:snap-none',
        )}
      >
        {JOB_STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            jobs={columns[status].flatMap((id) => byId.get(id) ?? [])}
            active={!!drag && columns[status].includes(drag.id)}
          />
        ))}
      </div>
      <DragOverlay>{dragged && <JobCard job={dragged} dragging />}</DragOverlay>
    </DndContext>
  );
}
