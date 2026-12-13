import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession, UserProfile } from '@jobpilot/shared';
import type { User } from '../../../domain/entities/user';
import type { IHasher } from '../../../domain/ports/hasher.port';
import type { ITokenService } from '../../../domain/ports/token-service.port';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

export function toUserProfile(user: User): UserProfile {
  return { id: user.id, email: user.email, name: user.name, isDemo: user.isDemo };
}

/**
 * bcrypt only reads the first 72 bytes, and JWTs of one user share that prefix,
 * so the token is reduced to a SHA-256 digest before it is hashed or compared.
 */
function digest(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Issues and rotates token pairs; shared by the register, login, demo and refresh use cases. */
@Injectable()
export class SessionService {
  constructor(
    @Inject('IUserRepository') private readonly users: IUserRepository,
    @Inject('ITokenService') private readonly tokens: ITokenService,
    @Inject('IHasher') private readonly hasher: IHasher,
  ) {}

  async start(user: User): Promise<AuthSession> {
    const pair = await this.tokens.issue(user.id);
    await this.users.setRefreshTokenHash(
      user.id,
      await this.hasher.hash(digest(pair.refreshToken)),
    );
    return { user: toUserProfile(user), ...pair };
  }

  /** Returns null when the refresh token is invalid, expired, logged out or already used. */
  async rotate(refreshToken: string): Promise<AuthSession | null> {
    const userId = await this.tokens.verifyRefreshToken(refreshToken);
    const user = userId ? await this.users.findById(userId) : null;
    if (!user?.refreshTokenHash) return null;
    if (!(await this.hasher.compare(digest(refreshToken), user.refreshTokenHash))) return null;

    const pair = await this.tokens.issue(user.id);
    const replaced = await this.users.replaceRefreshTokenHash(
      user.id,
      user.refreshTokenHash,
      await this.hasher.hash(digest(pair.refreshToken)),
    );
    return replaced ? { user: toUserProfile(user), ...pair } : null;
  }
}
