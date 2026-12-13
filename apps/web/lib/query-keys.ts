export const queryKeys = {
  jobs: ['jobs'] as const,
  job: (id: string) => ['job', id] as const,
  analysis: (jobId: string) => ['analysis', jobId] as const,
  interview: (jobId: string) => ['interview', jobId] as const,
  aiUsage: ['ai-usage'] as const,
  resume: ['resume'] as const,
  stats: ['stats'] as const,
};
