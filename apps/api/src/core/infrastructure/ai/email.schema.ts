import type { EmailView } from '@jobpilot/shared';
import { z } from 'zod';
import { parseJson } from './parse-json';

const emailSchema = z.object({
  subject: z
    .string()
    .transform((text) => text.replace(/\s+/g, ' ').trim().slice(0, 150))
    .pipe(z.string().min(1)),
  body: z
    .string()
    .transform((text) => text.trim().slice(0, 4000))
    .pipe(z.string().min(1)),
});

export const parseEmail = (answer: string): EmailView => parseJson(answer, emailSchema);
