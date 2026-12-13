import { Injectable } from '@nestjs/common';
import type { ICalendarFeedRepository } from '../../domain/repositories/calendar-feed.repository';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaCalendarFeedRepository implements ICalendarFeedRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getToken(userId: string): Promise<string | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { calendarToken: true },
    });
    return user?.calendarToken ?? null;
  }

  async setToken(userId: string, calendarToken: string | null): Promise<void> {
    await this.prisma.user.updateMany({ where: { id: userId }, data: { calendarToken } });
  }

  async findUserId(calendarToken: string): Promise<string | null> {
    const user = await this.prisma.user.findUnique({
      where: { calendarToken },
      select: { id: true },
    });
    return user?.id ?? null;
  }
}
