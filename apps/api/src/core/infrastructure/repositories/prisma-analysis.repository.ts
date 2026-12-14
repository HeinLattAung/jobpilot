import { Injectable } from '@nestjs/common';
import type { CoverLetterOptions } from '@jobpilot/shared';
import type { Analysis, AnalysisResult } from '../../domain/entities/analysis';
import type {
  IAnalysisRepository,
  JobForAnalysis,
} from '../../domain/repositories/analysis.repository';
import { PrismaService } from '../prisma/prisma.service';

/** Updates use `updateMany` because the job can be deleted while its analysis is running. */
@Injectable()
export class PrismaAnalysisRepository implements IAnalysisRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findJob(userId: string, jobId: string): Promise<JobForAnalysis | null> {
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, userId },
      select: {
        company: true,
        title: true,
        description: true,
        appliedAt: true,
        analysis: true,
        user: { select: { name: true } },
      },
    });
    if (!job) return null;
    const { user, ...rest } = job;
    return { ...rest, applicantName: user.name };
  }

  request(jobId: string): Promise<Analysis> {
    const reset = { status: 'PENDING', attempts: 0, error: null } as const;
    return this.prisma.analysis.upsert({
      where: { jobId },
      create: { jobId, ...reset },
      update: reset,
    });
  }

  async start(analysisId: string): Promise<{ userId: string; jobDescription: string } | null> {
    await this.prisma.analysis.updateMany({
      where: { id: analysisId },
      data: { status: 'PROCESSING', attempts: { increment: 1 } },
    });
    const analysis = await this.prisma.analysis.findUnique({
      where: { id: analysisId },
      select: { job: { select: { userId: true, description: true } } },
    });
    return analysis && { userId: analysis.job.userId, jobDescription: analysis.job.description };
  }

  async complete(analysisId: string, result: AnalysisResult, model: string): Promise<void> {
    await this.prisma.analysis.updateMany({
      where: { id: analysisId },
      data: { ...result, model, status: 'DONE', error: null },
    });
  }

  async fail(analysisId: string, message: string): Promise<void> {
    await this.prisma.analysis.updateMany({
      where: { id: analysisId },
      data: { status: 'FAILED', error: message },
    });
  }

  async saveCoverLetter(
    analysisId: string,
    coverLetter: string,
    { tone, length }: CoverLetterOptions,
  ): Promise<void> {
    await this.prisma.analysis.updateMany({
      where: { id: analysisId },
      data: { coverLetter, coverLetterTone: tone, coverLetterLength: length },
    });
  }
}
