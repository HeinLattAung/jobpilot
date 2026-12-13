export interface ResumeSuggestion {
  /** A line exactly as it stands in the resume, so it can be found and replaced. */
  original: string;
  improved: string;
  /** Why the change helps for this job. */
  reason: string;
}

export interface ResumeReviewView {
  suggestions: ResumeSuggestion[];
  /** True when the user has saved another resume since. */
  outdated: boolean;
  /** ISO 8601 date. */
  createdAt: string;
}
