import type { TaskView } from '@jobpilot/shared';
import { dayKey, formatTime, monthWeeks } from '@/lib/tasks';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** More than this does not fit in a day; the list beside the month shows all. */
const MAX_SHOWN = 2;

interface MonthGridProps {
  year: number;
  /** 0 is January. */
  month: number;
  tasksByDay: Map<string, TaskView[]>;
  selected: string | null;
  onSelect: (day: string) => void;
}

export function MonthGrid({ year, month, tasksByDay, selected, onSelect }: MonthGridProps) {
  const today = dayKey(new Date());
  return (
    <table className="w-full table-fixed border-separate border-spacing-1">
      <thead>
        <tr>
          {WEEKDAYS.map((weekday) => (
            <th
              key={weekday}
              scope="col"
              abbr={weekday}
              className="text-muted-foreground pb-2 text-center text-sm font-normal"
            >
              {weekday.slice(0, 3)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {monthWeeks(year, month).map((week) => (
          <tr key={week[0]}>
            {week.map((day) => (
              <td key={day} className="p-0">
                <Day
                  day={day}
                  tasks={tasksByDay.get(day) ?? []}
                  outside={Number(day.slice(5, 7)) !== month + 1}
                  isToday={day === today}
                  isSelected={day === selected}
                  onSelect={onSelect}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface DayProps {
  day: string;
  tasks: TaskView[];
  outside: boolean;
  isToday: boolean;
  isSelected: boolean;
  onSelect: (day: string) => void;
}

function Day({ day, tasks, outside, isToday, isSelected, onSelect }: DayProps) {
  const name = new Date(`${day}T00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  return (
    <button
      type="button"
      onClick={() => onSelect(day)}
      aria-pressed={isSelected}
      aria-current={isToday ? 'date' : undefined}
      aria-label={tasks.length ? `${name}, ${tasks.length} planned` : name}
      className={cn(
        'focus-visible:ring-ring flex h-14 w-full flex-col items-center gap-1 rounded-2xl border border-transparent p-1.5 text-sm transition-colors outline-none focus-visible:ring-2 md:h-24 md:items-stretch',
        outside ? 'text-muted-foreground' : 'bg-muted/40',
        isSelected ? 'border-primary bg-accent' : 'hover:border-primary/60',
      )}
    >
      <span
        className={cn(
          'grid size-6 shrink-0 place-items-center rounded-full text-center',
          isToday && 'bg-brand text-white',
        )}
      >
        {Number(day.slice(8))}
      </span>
      <span className="flex gap-1 md:hidden">
        {tasks.slice(0, 3).map((task) => (
          <span
            key={task.id}
            className={cn(
              'size-1.5 rounded-full',
              task.done ? 'bg-muted-foreground' : 'bg-primary',
            )}
          />
        ))}
      </span>
      <span className="hidden gap-1 text-left text-xs md:grid">
        {tasks.slice(0, MAX_SHOWN).map((task) => (
          <span
            key={task.id}
            className={cn(
              'truncate rounded-md px-1.5 py-0.5',
              task.done && 'text-muted-foreground line-through',
              !task.done && (task.kind === 'INTERVIEW' ? 'bg-brand text-white' : 'bg-muted'),
            )}
          >
            {task.kind === 'INTERVIEW' && task.dueAt && `${formatTime(task.dueAt)} `}
            {task.job.company}
          </span>
        ))}
        {tasks.length > MAX_SHOWN && (
          <span className="text-muted-foreground px-1.5">{tasks.length - MAX_SHOWN} more</span>
        )}
      </span>
    </button>
  );
}
