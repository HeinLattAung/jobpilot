import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession, UserProfile } from '@jobpilot/shared';
import { TtlCache } from '../../../../common/utils/ttl-cache';
import type { User } from '../../../domain/entities/user';
import type { IHasher } from '../../../domain/ports/hasher.port';
import type { ITokenService } from '../../../domain/ports/token-service.port';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

const REUSE_GRACE_MS = 60_000;
const MAX_ROTATE_ATTEMPTS = 3;
const MAX_RECENT_SESSIONS = 1000;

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
  /** New sessions by the digest of the token they were swapped for. */
  private readonly recent = new TtlCache<AuthSession | null>(REUSE_GRACE_MS, MAX_RECENT_SESSIONS);

  constructor(
    @Inject('IUserRepository') private readonly users: IUserRepository,
    @Inject('ITokenService') private readonly tokens: ITokenService,
    @Inject('IHasher') private readonly hasher: IHasher,
  ) {}

  async start(user: User): Promise<AuthSession> {
    const pair = await this.tokens.issue(user.id);
    if (user.isDemo) return { user: toUserProfile(user), ...pair };
    await this.users.setRefreshTokenHash(
      user.id,
      await this.hasher.hash(digest(pair.refreshToken)),
    );
    return { user: toUserProfile(user), ...pair };
  }

  /**
   * Returns null when the refresh token is invalid, expired, logged out or already used.
   * A page reloaded during a refresh sends the same token twice. Both requests get the same new
   * session; with two, the one that finishes last would end the one the page has received.
   */
  async rotate(refreshToken: string): Promise<AuthSession | null> {
    const userId = await this.tokens.verifyRefreshToken(refreshToken);
    if (!userId) return null;
    const token = digest(refreshToken);
    let isNew = false;
    const session = await this.recent.get(token, () => {
      isNew = true;
      return this.swap(userId, token);
    });
    if (isNew || !session) return session;

    const user = await this.users.findById(userId);
    if (!user) return null;
    const isCurrent =
      user.isDemo ||
      (user.refreshTokenHash !== null &&
        (await this.hasher.compare(digest(session.refreshToken), user.refreshTokenHash)));
    // Logged out or refreshed again since then: the remembered session no longer counts.
    return isCurrent ? { ...session, user: toUserProfile(user) } : this.swap(userId, token);
  }

  private async swap(userId: string, token: string): Promise<AuthSession | null> {
    for (let attempt = 1; attempt <= MAX_ROTATE_ATTEMPTS; attempt++) {
      const user = await this.users.findById(userId);
      // Many visitors share the demo account. One stored hash would log out all but the newest.
      if (user?.isDemo) return this.start(user);
      if (!user?.refreshTokenHash) return null;
      const replaced = await this.replacedToken(user, token);
      if (!replaced) return null;

      const pair = await this.tokens.issue(user.id);
      const saved = await this.users.replaceRefreshToken(user.id, user.refreshTokenHash, {
        refreshTokenHash: await this.hasher.hash(digest(pair.refreshToken)),
        ...replaced,
      });
      if (saved) return { user: toUserProfile(user), ...pair };
      // Another request changed the session in the meantime: look again.
    }
    return null;
  }

  /**
   * What to remember as the previous token, or null when the token is not accepted.
   * A page reloaded during a refresh never receives the new token, so the one before it still
   * works for a minute. Using it does not extend that minute.
   */
  private async replacedToken(
    user: User,
    token: string,
  ): Promise<Pick<User, 'previousRefreshTokenHash' | 'refreshTokenRotatedAt'> | null> {
    if (user.refreshTokenHash && (await this.hasher.compare(token, user.refreshTokenHash))) {
      return { previousRefreshTokenHash: user.refreshTokenHash, refreshTokenRotatedAt: new Date() };
    }
    const { previousRefreshTokenHash, refreshTokenRotatedAt } = user;
    if (!previousRefreshTokenHash || !refreshTokenRotatedAt) return null;
    if (Date.now() - refreshTokenRotatedAt.getTime() > REUSE_GRACE_MS) return null;
    return (await this.hasher.compare(token, previousRefreshTokenHash))
      ? { previousRefreshTokenHash, refreshTokenRotatedAt }
      : null;
  }
}
