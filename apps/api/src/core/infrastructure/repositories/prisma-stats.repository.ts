import { Injectable } from '@nestjs/common';
import type { IStatsRepository, JobFacts } from '../../domain/repositories/stats.repository';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaStatsRepository implements IStatsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async jobFacts(userId: string): Promise<JobFacts[]> {
    const jobs = await this.prisma.job.findMany({
      where: { userId },
      select: {
        status: true,
        appliedAt: true,
        history: { select: { to: true } },
        analysis: { select: { status: true, missingSkills: true } },
      },
    });
    return jobs.map(({ history, analysis, ...job }) => ({
      ...job,
      reached: history.map((change) => change.to),
      missingSkills: analysis?.status === 'DONE' ? analysis.missingSkills : [],
    }));
  }
}
