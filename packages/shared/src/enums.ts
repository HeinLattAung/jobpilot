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

/** EXPERIENCE asks about the resume, TECHNICAL about the job's skills, GAP about a missing skill. */
export const QuestionKind = {
  EXPERIENCE: 'EXPERIENCE',
  TECHNICAL: 'TECHNICAL',
  GAP: 'GAP',
} as const;
export type QuestionKind = (typeof QuestionKind)[keyof typeof QuestionKind];

/** What an email to the company is for. */
export const EmailKind = {
  APPLY: 'APPLY',
  FOLLOW_UP: 'FOLLOW_UP',
  THANK_YOU: 'THANK_YOU',
  REPLY: 'REPLY',
  WITHDRAW: 'WITHDRAW',
} as const;
export type EmailKind = (typeof EmailKind)[keyof typeof EmailKind];

/** A TODO belongs to a whole day, or to no day; an INTERVIEW always has an exact time. */
export const TaskKind = { TODO: 'TODO', INTERVIEW: 'INTERVIEW' } as const;
export type TaskKind = (typeof TaskKind)[keyof typeof TaskKind];
