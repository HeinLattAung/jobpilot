import { Injectable } from '@nestjs/common';
import type { Session, SessionTokens } from '../../domain/entities/session';
import type { ISessionRepository } from '../../domain/repositories/session.repository';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaSessionRepository implements ISessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<Session | null> {
    return this.prisma.session.findUnique({ where: { id } });
  }

  async create(session: Session): Promise<void> {
    await this.prisma.session.create({ data: session });
  }

  async replaceTokens(id: string, currentHash: string, next: SessionTokens): Promise<boolean> {
    const { count } = await this.prisma.session.updateMany({
      where: { id, tokenHash: currentHash },
      data: next,
    });
    return count === 1;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { id } });
  }

  async deleteUnused(userId: string, before: Date): Promise<void> {
    await this.prisma.session.deleteMany({ where: { userId, rotatedAt: { lt: before } } });
  }
}
