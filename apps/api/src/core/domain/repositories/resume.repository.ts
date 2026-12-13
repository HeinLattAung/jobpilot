import type { NewResume, Resume } from '../entities/resume';

export interface IResumeRepository {
  findActive(userId: string): Promise<Resume | null>;
  /** Saves the resume as the user's active one; their older resumes are kept but become inactive. */
  createActive(resume: NewResume): Promise<Resume>;
}
