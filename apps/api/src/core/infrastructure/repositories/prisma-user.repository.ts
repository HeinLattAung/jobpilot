import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { NewUser, RefreshTokenState, User } from '../../domain/entities/user';
import { EmailTakenError } from '../../domain/errors/email-taken.error';
import type { IUserRepository } from '../../domain/repositories/user.repository';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findDemo(): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { isDemo: true } });
  }

  async create(user: NewUser): Promise<User> {
    try {
      return await this.prisma.user.create({ data: user });
    } catch (error) {
      // P2002 = unique constraint; `email` is the only unique field callers can set.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new EmailTakenError();
      }
      throw error;
    }
  }

  async updateName(userId: string, name: string): Promise<User | null> {
    await this.prisma.user.updateMany({ where: { id: userId }, data: { name } });
    return this.findById(userId);
  }

  async delete(userId: string): Promise<void> {
    await this.prisma.user.deleteMany({ where: { id: userId } });
  }

  async setRefreshTokenHash(userId: string, hash: string | null): Promise<void> {
    await this.prisma.user.updateMany({
      where: { id: userId },
      data: {
        refreshTokenHash: hash,
        previousRefreshTokenHash: null,
        refreshTokenRotatedAt: null,
      },
    });
  }

  async replaceRefreshToken(
    userId: string,
    currentHash: string,
    next: RefreshTokenState,
  ): Promise<boolean> {
    const { count } = await this.prisma.user.updateMany({
      where: { id: userId, refreshTokenHash: currentHash },
      data: next,
    });
    return count === 1;
  }
}
