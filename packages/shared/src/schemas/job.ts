import { z } from 'zod';
import { JobStatus, type AnalysisStatus } from '../enums';
import type { AnalysisView } from './analysis';

export const JOB_LIMITS = {
  name: 200,
  detail: 200,
  url: 2000,
  descriptionMin: 100,
  descriptionMax: 20_000,
  notes: 20_000,
  search: 100,
} as const;

/** Optional text field: an empty form input is stored as null. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullish();

export const createJobSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(JOB_LIMITS.name),
  title: z.string().trim().min(1, 'Job title is required').max(JOB_LIMITS.name),
  description: z
    .string()
    .trim()
    .min(
      JOB_LIMITS.descriptionMin,
      `Paste the full job description (at least ${JOB_LIMITS.descriptionMin} characters)`,
    )
    .max(JOB_LIMITS.descriptionMax),
  // Only web links: the URL is shown as a clickable link, so "javascript:" must not get through.
  url: z
    .union([
      z.literal('').transform(() => null),
      z.url({ protocol: /^https?$/, error: 'Enter a link that starts with https://' }),
    ])
    .nullish(),
  location: optionalText(JOB_LIMITS.detail),
  salary: optionalText(JOB_LIMITS.detail),
  status: z.enum(JobStatus).optional(),
});
export type CreateJobInput = z.infer<typeof createJobSchema>;
/** What a form holds before validation. */
export type CreateJobFormValues = z.input<typeof createJobSchema>;

/** Status is not here on purpose: it changes through a move, which also records history. */
export const updateJobSchema = createJobSchema
  .omit({ status: true })
  .partial()
  .extend({ notes: optionalText(JOB_LIMITS.notes) });
export type UpdateJobInput = z.infer<typeof updateJobSchema>;

/**
 * Where to drop a card: below `afterId` and above `beforeId`. At the top of a column only
 * `beforeId` exists, at the bottom only `afterId`. With neither, the card goes to the top.
 */
export const moveJobSchema = z.object({
  status: z.enum(JobStatus),
  beforeId: z.string().optional(),
  afterId: z.string().optional(),
});
export type MoveJobInput = z.infer<typeof moveJobSchema>;

export interface ListJobsQuery {
  q?: string;
  status?: JobStatus;
}

/** A card on the board. Dates are ISO 8601 strings. */
export interface JobCard {
  id: string;
  company: string;
  title: string;
  url: string | null;
  location: string | null;
  salary: string | null;
  status: JobStatus;
  position: number;
  appliedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Null until an analysis is requested. */
  analysis: { status: AnalysisStatus; matchScore: number | null } | null;
}

export interface StatusChangeView {
  /** Null for the entry made when the job was added. */
  from: JobStatus | null;
  to: JobStatus;
  changedAt: string;
}

export interface JobDetail extends Omit<JobCard, 'analysis'> {
  analysis: AnalysisView | null;
  description: string;
  notes: string | null;
  /** Newest first. */
  history: StatusChangeView[];
}
