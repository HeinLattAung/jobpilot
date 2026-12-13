import { Injectable } from '@nestjs/common';
import type { ResumeSuggestion } from '@jobpilot/shared';
import type { Prisma, ResumeReview as ReviewRow } from '@prisma/client';
import type { ResumeReview } from '../../domain/entities/resume-review';
import type { IResumeReviewRepository } from '../../domain/repositories/resume-review.repository';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaResumeReviewRepository implements IResumeReviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  async find(userId: string, jobId: string): Promise<ResumeReview | null> {
    const row = await this.prisma.resumeReview.findFirst({ where: { jobId, job: { userId } } });
    return row && toReview(row);
  }

  async save(
    jobId: string,
    resumeId: string,
    suggestions: ResumeSuggestion[],
  ): Promise<ResumeReview> {
    const data = {
      resumeId,
      suggestions: suggestions as unknown as Prisma.InputJsonValue,
      createdAt: new Date(),
    };
    return toReview(
      await this.prisma.resumeReview.upsert({
        where: { jobId },
        create: { jobId, ...data },
        update: data,
      }),
    );
  }
}

/** The column is only written by `save` and the demo content, so its shape is known. */
function toReview(row: ReviewRow): ResumeReview {
  return { ...row, suggestions: row.suggestions as unknown as ResumeSuggestion[] };
}
