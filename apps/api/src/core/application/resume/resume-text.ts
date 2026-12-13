import type { ResumeView } from '@jobpilot/shared';
import { cleanText } from '../../../common/utils/clean-text';
import type { Resume } from '../../domain/entities/resume';

/** Cleans the text and removes the extra blank lines that PDFs tend to contain. */
export function cleanResumeText(text: string): string {
  return cleanText(text)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n');
}

export function toResumeView(resume: Resume): ResumeView {
  return {
    id: resume.id,
    fileName: resume.fileName,
    text: resume.text,
    createdAt: resume.createdAt.toISOString(),
  };
}
