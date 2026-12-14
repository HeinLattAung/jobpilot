'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  createJobSchema,
  JOB_STATUSES,
  type CreateJobFormValues,
  type CreateJobInput,
  type JobDetail,
} from '@jobpilot/shared';
import { Controller, useForm } from 'react-hook-form';
import { FormField } from '@/components/common/FormField';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { STATUS_LABELS } from '@/lib/format';

interface JobFormProps {
  /** The job to edit. Leave it out to add a new one. */
  job?: JobDetail;
  /** What a new job starts with. */
  initial?: CreateJobFormValues;
  pending: boolean;
  onSubmit: (input: CreateJobInput) => void;
  onCancel: () => void;
}

export function JobForm({ job, initial, pending, onSubmit, onCancel }: JobFormProps) {
  const start = job ?? initial;
  const { register, control, handleSubmit, formState } = useForm<
    CreateJobFormValues,
    unknown,
    CreateJobInput
  >({
    resolver: zodResolver(createJobSchema),
    defaultValues: {
      company: start?.company ?? '',
      title: start?.title ?? '',
      description: start?.description ?? '',
      url: start?.url ?? '',
      location: start?.location ?? '',
      salary: start?.salary ?? '',
      status: job?.status ?? 'SAVED',
    },
  });
  const { errors } = formState;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="glass grid gap-6 p-4 md:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="company" label="Company" required error={errors.company?.message}>
          {(props) => <Input {...props} {...register('company')} />}
        </FormField>
        <FormField id="title" label="Job title" required error={errors.title?.message}>
          {(props) => <Input {...props} {...register('title')} />}
        </FormField>
      </div>
      <FormField
        id="description"
        label="Job description"
        required
        hint="Paste the full text. The AI compares it with your resume."
        error={errors.description?.message}
      >
        {(props) => (
          <Textarea {...props} className="max-h-[60vh] min-h-48" {...register('description')} />
        )}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="url" label="Link" error={errors.url?.message}>
          {(props) => <Input {...props} type="url" placeholder="https://" {...register('url')} />}
        </FormField>
        <FormField id="location" label="Location" error={errors.location?.message}>
          {(props) => <Input {...props} {...register('location')} />}
        </FormField>
        <FormField id="salary" label="Salary" error={errors.salary?.message}>
          {(props) => <Input {...props} {...register('salary')} />}
        </FormField>
        {!job && (
          <FormField id="status" label="Status" error={errors.status?.message}>
            {(props) => (
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger {...props} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {JOB_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            )}
          </FormField>
        )}
      </div>
      <div className="flex gap-2">
        <SubmitButton size="lg" pending={pending}>
          {job ? 'Save changes' : 'Add job'}
        </SubmitButton>
        <Button type="button" variant="ghost" size="lg" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
