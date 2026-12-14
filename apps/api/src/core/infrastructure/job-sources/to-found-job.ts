import { JOB_LIMITS, type FoundJob } from '@jobpilot/shared';
import { z } from 'zod';
import { cleanText } from '../../../common/utils/clean-text';
import { decodeEntities, htmlToText } from '../../../common/utils/html-to-text';

/** Sites are outside our control, so a link is only accepted when it is a web link. */
export const webUrl = z.url({ protocol: /^https?$/ }).max(JOB_LIMITS.url);

interface RawJob extends Omit<FoundJob, 'description' | 'salary' | 'postedAt'> {
  html: string;
  /** Amounts, or a text that the site wrote itself. */
  salary?:
    | {
        min?: number | null;
        max?: number | null;
        currency?: string | null;
        per?: string | null;
      }
    | string
    | null;
  postedAt: Date;
}

/** Brings a job into the shape and size our own job form accepts; null if it has too little text. */
export function toFoundJob({ html, salary, postedAt, ...job }: RawJob): FoundJob | null {
  const description = cleanText(htmlToText(html)).slice(0, JOB_LIMITS.descriptionMax);
  const short = (text: string, max: number) => cleanText(decodeEntities(text)).slice(0, max);
  const title = short(job.title, JOB_LIMITS.name);
  const company = short(job.company, JOB_LIMITS.name);
  if (!title || !company || description.length < JOB_LIMITS.descriptionMin) return null;
  return {
    ...job,
    title,
    company,
    location: short(job.location, JOB_LIMITS.detail),
    salary: formatSalary(salary),
    postedAt: Number.isNaN(postedAt.getTime()) ? null : postedAt.toISOString(),
    description,
  };
}

const PER: Record<string, string> = {
  annual: 'year',
  yearly: 'year',
  monthly: 'month',
  weekly: 'week',
  daily: 'day',
  hourly: 'hour',
};

function formatSalary(salary: RawJob['salary']): string | null {
  if (typeof salary === 'string') {
    return cleanText(decodeEntities(salary)).slice(0, JOB_LIMITS.detail) || null;
  }
  if (!salary?.currency) return null;
  const amounts = [...new Set([salary.min, salary.max])].filter((amount) => !!amount);
  if (amounts.length === 0) return null;
  const range = amounts.map((amount) => amount?.toLocaleString('en-US')).join(' - ');
  const per = PER[salary.per ?? ''];
  return `${range} ${salary.currency}${per ? ` per ${per}` : ''}`;
}

/** Reads each item on its own, so one odd job does not hide the others. */
export function parseEach<T>(schema: z.ZodType<T>, items: unknown[]): T[] {
  return items.flatMap((item) => {
    const result = schema.safeParse(item);
    return result.success ? [result.data] : [];
  });
}
