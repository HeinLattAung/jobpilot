import { Injectable } from '@nestjs/common';
import type { NewResume, Resume } from '../../domain/entities/resume';
import type { IResumeRepository } from '../../domain/repositories/resume.repository';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaResumeRepository implements IResumeRepository {
  constructor(private readonly prisma: PrismaService) {}

  findActive(userId: string): Promise<Resume | null> {
    return this.prisma.resume.findFirst({
      where: { userId, isActive: true },
      // Two simultaneous uploads could both end up active; the newest one wins.
      orderBy: { createdAt: 'desc' },
    });
  }

  async createActive(resume: NewResume): Promise<Resume> {
    const [, created] = await this.prisma.$transaction([
      this.prisma.resume.updateMany({
        where: { userId: resume.userId, isActive: true },
        data: { isActive: false },
      }),
      this.prisma.resume.create({ data: resume }),
    ]);
    return created;
  }
}
