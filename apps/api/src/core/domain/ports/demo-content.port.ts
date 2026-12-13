export interface IDemoContent {
  /** Restores the sample jobs of the demo user if they were last restored before `before`. */
  resetIfOlderThan(before: Date): Promise<void>;
}
