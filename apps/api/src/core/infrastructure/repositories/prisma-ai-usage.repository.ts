import { Injectable } from '@nestjs/common';
import type { IAiUsageRepository } from '../../domain/repositories/ai-usage.repository';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaAiUsageRepository implements IAiUsageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async take(userId: string, day: Date, limit: number): Promise<boolean> {
    // One statement, so simultaneous requests cannot pass the limit together.
    const rows = await this.prisma.$queryRaw<unknown[]>`
      INSERT INTO "AiUsage" ("userId", "day", "count") VALUES (${userId}, ${day}::date, 1)
      ON CONFLICT ("userId", "day") DO UPDATE SET "count" = "AiUsage"."count" + 1
      WHERE "AiUsage"."count" < ${limit}
      RETURNING "count"`;
    return rows.length === 1;
  }

  async giveBack(userId: string, day: Date): Promise<void> {
    await this.prisma.aiUsage.updateMany({
      where: { userId, day, count: { gt: 0 } },
      data: { count: { decrement: 1 } },
    });
  }

  async count(userId: string, day: Date): Promise<number> {
    const usage = await this.prisma.aiUsage.findUnique({ where: { userId_day: { userId, day } } });
    return usage?.count ?? 0;
  }
}
