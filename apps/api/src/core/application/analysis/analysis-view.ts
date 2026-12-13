import type { AnalysisView } from '@jobpilot/shared';
import type { Analysis } from '../../domain/entities/analysis';

export function toAnalysisView(analysis: Analysis): AnalysisView {
  return {
    status: analysis.status,
    matchScore: analysis.matchScore,
    requiredSkills: analysis.requiredSkills,
    niceToHave: analysis.niceToHave,
    matchedSkills: analysis.matchedSkills,
    missingSkills: analysis.missingSkills,
    tips: analysis.tips,
    coverLetter: analysis.coverLetter,
    coverLetterTone: analysis.coverLetterTone,
    coverLetterLength: analysis.coverLetterLength,
    error: analysis.error,
    updatedAt: analysis.updatedAt.toISOString(),
  };
}
