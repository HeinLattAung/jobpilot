export const ANALYSIS_ATTEMPTS = 3;
export const ANALYSIS_RETRY_DELAY_MS = 5000;

export interface IAnalysisQueue {
  /** Adding an analysis that is already waiting or running has no effect. */
  enqueue(analysisId: string): Promise<void>;
}
