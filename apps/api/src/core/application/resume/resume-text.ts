import type { ResumeView } from '@jobpilot/shared';
import type { Resume } from '../../domain/entities/resume';

/** Removes control characters (PostgreSQL rejects NUL bytes, which PDFs can contain) and extra blank lines. */
export function cleanResumeText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{Cc}\n\t]/gu, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function toResumeView(resume: Resume): ResumeView {
  return {
    id: resume.id,
    fileName: resume.fileName,
    text: resume.text,
    createdAt: resume.createdAt.toISOString(),
  };
}
