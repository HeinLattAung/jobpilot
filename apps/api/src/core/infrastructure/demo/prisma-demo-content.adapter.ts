import { Injectable } from '@nestjs/common';
import type { IDemoContent } from '../../domain/ports/demo-content.port';
import { PrismaService } from '../prisma/prisma.service';
import { writeDemoContent } from './demo-content';

@Injectable()
export class PrismaDemoContentAdapter implements IDemoContent {
  constructor(private readonly prisma: PrismaService) {}

  async resetIfOlderThan(before: Date): Promise<void> {
    await this.prisma.$transaction(
      async (tx) => {
        const demo = await tx.user.findFirst({ where: { isDemo: true }, select: { id: true } });
        if (!demo) return;
        // Also locks the row, so of two visitors logging in together only one resets.
        const { count } = await tx.user.updateMany({
          where: { id: demo.id, OR: [{ demoResetAt: null }, { demoResetAt: { lt: before } }] },
          data: { demoResetAt: new Date() },
        });
        if (count === 1) await writeDemoContent(tx, demo.id);
      },
      // Neon may need a few seconds to wake up.
      { maxWait: 10_000, timeout: 30_000 },
    );
  }
}
