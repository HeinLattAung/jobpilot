import type { NewResume, Resume } from '../../src/core/domain/entities/resume';
import type { IResumeRepository } from '../../src/core/domain/repositories/resume.repository';

export class InMemoryResumeRepository implements IResumeRepository {
  readonly resumes: Resume[] = [];

  async findActive(userId: string): Promise<Resume | null> {
    return this.resumes.find((r) => r.userId === userId && r.isActive) ?? null;
  }

  async createActive(resume: NewResume): Promise<Resume> {
    for (const r of this.resumes) if (r.userId === resume.userId) r.isActive = false;
    const created: Resume = {
      id: `resume-${this.resumes.length + 1}`,
      isActive: true,
      createdAt: new Date(),
      ...resume,
    };
    this.resumes.push(created);
    return created;
  }
}
