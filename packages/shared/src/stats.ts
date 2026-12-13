export interface WeeklyCount {
  /** Monday of the week, as YYYY-MM-DD. */
  weekStart: string;
  count: number;
}

export interface Stats {
  totalJobs: number;
  appliedThisWeek: number;
  /** Jobs currently in the Interview column. */
  interviews: number;
  /** Percentage 0-100 of applied jobs that reached INTERVIEW or OFFER; null when none applied. */
  interviewRate: number | null;
  /** The last 8 weeks, oldest first; the last one is the current week. */
  weekly: WeeklyCount[];
  topMissingSkills: { skill: string; count: number }[];
}
