import type { ResumeSuggestion } from '@jobpilot/shared';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { hasPlaceholder } from '@/lib/apply-suggestions';

interface SuggestionItemProps {
  id: string;
  suggestion: ResumeSuggestion;
  selected: boolean;
  onSelectedChange: (selected: boolean) => void;
  onCopy: () => void;
}

/** One line of the resume, before and after. */
export function SuggestionItem({
  id,
  suggestion,
  selected,
  onSelectedChange,
  onCopy,
}: SuggestionItemProps) {
  return (
    <li className="grid gap-4 py-6 text-[0.9375rem] leading-relaxed">
      <dl className="grid gap-4">
        <div>
          <dt className="text-muted-foreground mb-1 text-sm">In your resume now</dt>
          <dd className="max-w-prose">{suggestion.original}</dd>
        </div>
        <div className="bg-accent rounded-xl p-4">
          <dt className="mb-1 text-sm font-semibold">Better for this job</dt>
          <dd className="max-w-prose">{suggestion.improved}</dd>
          {hasPlaceholder(suggestion.improved) && (
            <dd className="text-muted-foreground mt-2 text-sm">
              Replace the [brackets] with your own fact, or leave that part out.
            </dd>
          )}
        </div>
        <div>
          <dt className="sr-only">Why</dt>
          <dd className="text-muted-foreground max-w-prose text-sm">{suggestion.reason}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <label htmlFor={id} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm">
          <input
            id={id}
            type="checkbox"
            checked={selected}
            onChange={(event) => onSelectedChange(event.target.checked)}
            className="accent-primary size-4.5 cursor-pointer"
          />
          This is true, use it
        </label>
        <Button variant="ghost" size="sm" onClick={onCopy}>
          <Copy aria-hidden /> Copy this line
        </Button>
      </div>
    </li>
  );
}
