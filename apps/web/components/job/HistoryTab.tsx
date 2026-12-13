import type { StatusChangeView } from '@jobpilot/shared';
import { formatDateTime, STATUS_LABELS } from '@/lib/format';

export function HistoryTab({ history }: { history: StatusChangeView[] }) {
  return (
    <ol className="grid gap-4 border-l pl-5">
      {history.map(({ from, to, changedAt }) => (
        <li key={`${changedAt}-${to}`} className="relative text-sm">
          <span
            className="bg-primary ring-card absolute top-1.5 -left-[1.5625rem] size-2 rounded-full ring-4"
            aria-hidden
          />
          <p>
            {from
              ? `Moved from ${STATUS_LABELS[from]} to ${STATUS_LABELS[to]}`
              : `Added to ${STATUS_LABELS[to]}`}
          </p>
          <time dateTime={changedAt} className="text-muted-foreground">
            {formatDateTime(changedAt)}
          </time>
        </li>
      ))}
    </ol>
  );
}
