export const JobStatus = {
  SAVED: 'SAVED',
  APPLIED: 'APPLIED',
  INTERVIEW: 'INTERVIEW',
  OFFER: 'OFFER',
  REJECTED: 'REJECTED',
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];
export const JOB_STATUSES = Object.values(JobStatus);

export const AnalysisStatus = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  DONE: 'DONE',
  FAILED: 'FAILED',
} as const;
export type AnalysisStatus = (typeof AnalysisStatus)[keyof typeof AnalysisStatus];

export const Tone = { FORMAL: 'FORMAL', FRIENDLY: 'FRIENDLY' } as const;
export type Tone = (typeof Tone)[keyof typeof Tone];

export const Length = { SHORT: 'SHORT', MEDIUM: 'MEDIUM' } as const;
export type Length = (typeof Length)[keyof typeof Length];
