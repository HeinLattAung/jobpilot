'use client';

import { useState } from 'react';
import { createTaskSchema, TASK_LIMITS, TaskKind, type JobCard } from '@jobpilot/shared';
import { toast } from 'sonner';
import { FormField } from '@/components/common/FormField';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateTask } from '@/hooks/useTasks';
import { errorMessage } from '@/lib/api-client';
import { toDueAt } from '@/lib/tasks';
import { cn } from '@/lib/utils';

const KINDS = [
  { kind: TaskKind.TODO, label: 'To-do', placeholder: 'Send my portfolio', submit: 'Add to-do' },
  {
    kind: TaskKind.INTERVIEW,
    label: 'Interview',
    placeholder: 'Video call with the team lead',
    submit: 'Add interview',
  },
] as const;

type Props = {
  /** The day to start with, like "2026-12-20". */
  day?: string;
  onAdded?: () => void;
} & (
  | { jobId: string; jobs?: undefined }
  | { jobId?: undefined; /** The user picks one of these. */ jobs: JobCard[] }
);

export function TaskForm({ day: firstDay = '', onAdded, jobId, jobs }: Props) {
  const create = useCreateTask();
  const [kind, setKind] = useState<TaskKind>(TaskKind.TODO);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(firstDay);
  const [time, setTime] = useState('');
  const [pickedJob, setPickedJob] = useState('');
  const [errors, setErrors] = useState<{ job?: string; title?: string; dueAt?: string }>({});
  const text = KINDS.find((option) => option.kind === kind) ?? KINDS[0];
  const isInterview = kind === TaskKind.INTERVIEW;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const target = jobId ?? pickedJob;
    const result = createTaskSchema.safeParse({ kind, title, dueAt: toDueAt(kind, day, time) });
    const issue = (field: string) =>
      result.error?.issues.find(({ path }) => path[0] === field)?.message;
    setErrors({
      job: target ? undefined : 'Choose a job',
      title: issue('title'),
      dueAt: issue('dueAt'),
    });
    if (!target || !result.success) return;
    create.mutate(
      { jobId: target, input: result.data },
      {
        onSuccess: () => {
          setTitle('');
          setDay(firstDay);
          setTime('');
          toast.success(isInterview ? 'Interview added' : 'To-do added');
          onAdded?.();
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <fieldset className="bg-muted flex w-fit gap-1 rounded-full p-1">
        <legend className="sr-only">What to add</legend>
        {KINDS.map((option) => (
          <label
            key={option.kind}
            className={cn(
              'has-focus-visible:ring-ring cursor-pointer rounded-full px-4 py-1.5 text-sm transition-colors has-focus-visible:ring-2',
              kind === option.kind
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name="task-kind"
              className="sr-only"
              checked={kind === option.kind}
              onChange={() => {
                setKind(option.kind);
                setErrors({});
              }}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      {jobs && (
        <FormField id="task-job" label="Job" required error={errors.job}>
          {(props) => (
            <Select value={pickedJob} onValueChange={setPickedJob}>
              <SelectTrigger {...props} className="w-full min-w-0">
                <SelectValue placeholder="Choose a job" />
              </SelectTrigger>
              <SelectContent>
                {jobs.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.company}, {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
      )}
      <FormField id="task-title" label="What" required error={errors.title}>
        {(props) => (
          <Input
            {...props}
            value={title}
            maxLength={TASK_LIMITS.title}
            placeholder={text.placeholder}
            onChange={(event) => setTitle(event.target.value)}
          />
        )}
      </FormField>
      <div className="flex flex-wrap gap-4">
        <div className="min-w-40 flex-1">
          <FormField
            id="task-day"
            label={isInterview ? 'Date' : 'Date (optional)'}
            required={isInterview}
            error={errors.dueAt}
          >
            {(props) => (
              <Input
                {...props}
                type="date"
                max="9999-12-31"
                value={day}
                onChange={(event) => setDay(event.target.value)}
              />
            )}
          </FormField>
        </div>
        {isInterview && (
          <div className="min-w-32 flex-1">
            <FormField id="task-time" label="Time" required>
              {(props) => (
                <Input
                  {...props}
                  type="time"
                  aria-invalid={!!errors.dueAt}
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                />
              )}
            </FormField>
          </div>
        )}
      </div>
      <SubmitButton className="w-fit" pending={create.isPending}>
        {text.submit}
      </SubmitButton>
    </form>
  );
}
