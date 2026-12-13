export const queryKeys = {
  jobs: ['jobs'] as const,
  job: (id: string) => ['job', id] as const,
  analysis: (jobId: string) => ['analysis', jobId] as const,
  interview: (jobId: string) => ['interview', jobId] as const,
  resumeReview: (jobId: string) => ['resume-review', jobId] as const,
  aiUsage: ['ai-usage'] as const,
  resume: ['resume'] as const,
  tasks: ['tasks'] as const,
  calendarFeed: ['calendar-feed'] as const,
  jobSearch: (query: string, country: string | null) => ['job-search', query, country] as const,
  stats: ['stats'] as const,
};
