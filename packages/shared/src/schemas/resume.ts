import { z } from 'zod';

export const RESUME_MIN_CHARS = 200;
export const RESUME_MAX_CHARS = 50_000;
export const RESUME_MAX_FILE_BYTES = 2 * 1024 * 1024;

/** Length with runs of whitespace counted once, so blank space does not count as content. */
export function resumeContentLength(text: string): number {
  return text.trim().replace(/\s+/g, ' ').length;
}

export const resumeTextSchema = z.object({
  text: z
    .string()
    .max(RESUME_MAX_CHARS, `Resume must be at most ${RESUME_MAX_CHARS} characters`)
    .refine(
      (text) => resumeContentLength(text) >= RESUME_MIN_CHARS,
      `Resume must be at least ${RESUME_MIN_CHARS} characters`,
    ),
});
export type ResumeTextInput = z.infer<typeof resumeTextSchema>;

export interface ResumeView {
  id: string;
  /** Null when the text was pasted. */
  fileName: string | null;
  text: string;
  /** ISO 8601 date. */
  createdAt: string;
}
