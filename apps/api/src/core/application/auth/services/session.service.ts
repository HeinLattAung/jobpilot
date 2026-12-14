import { createHash, randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession, UserProfile } from '@jobpilot/shared';
import { TtlCache } from '../../../../common/utils/ttl-cache';
import type { Session, SessionTokens } from '../../../domain/entities/session';
import type { User } from '../../../domain/entities/user';
import type { ITokenService, RefreshTokenOwner } from '../../../domain/ports/token-service.port';
import type { ISessionRepository } from '../../../domain/repositories/session.repository';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

const REUSE_GRACE_MS = 60_000;
const MAX_ROTATE_ATTEMPTS = 3;
const MAX_RECENT_SESSIONS = 1000;
/** A little longer than a refresh token lives, so only sessions that cannot be used are removed. */
const UNUSED_AFTER_MS = 8 * 24 * 60 * 60_000;

export function toUserProfile(user: User): UserProfile {
  return { id: user.id, email: user.email, name: user.name, isDemo: user.isDemo };
}

/** A fast hash is enough: unlike a password, a token is too random to guess. */
function digest(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Issues and rotates token pairs; shared by the register, login, demo and refresh use cases.
 * Every login is its own session, so people stay logged in on all their devices.
 */
@Injectable()
export class SessionService {
  /** New token pairs by the digest of the token they were swapped for. */
  private readonly recent = new TtlCache<AuthSession | null>(REUSE_GRACE_MS, MAX_RECENT_SESSIONS);

  constructor(
    @Inject('IUserRepository') private readonly users: IUserRepository,
    @Inject('ISessionRepository') private readonly sessions: ISessionRepository,
    @Inject('ITokenService') private readonly tokens: ITokenService,
  ) {}

  async start(user: User): Promise<AuthSession> {
    // Many visitors share the demo account, so its sessions are not stored.
    if (user.isDemo) return { user: toUserProfile(user), ...(await this.tokens.issue(user.id)) };

    const id = randomUUID();
    const pair = await this.tokens.issue(user.id, id);
    await this.sessions.deleteUnused(user.id, new Date(Date.now() - UNUSED_AFTER_MS));
    await this.sessions.create({
      id,
      userId: user.id,
      tokenHash: digest(pair.refreshToken),
      previousTokenHash: null,
      rotatedAt: new Date(),
    });
    return { user: toUserProfile(user), ...pair };
  }

  /** Ends the session on this device only. */
  async end(sessionId: string): Promise<void> {
    await this.sessions.delete(sessionId);
  }

  /**
   * Returns null when the refresh token is invalid, expired, logged out or already used.
   * A page reloaded during a refresh sends the same token twice. Both requests get the same new
   * tokens; with two pairs, the one saved last would end the one the page has received.
   */
  async rotate(refreshToken: string): Promise<AuthSession | null> {
    const owner = await this.tokens.verifyRefreshToken(refreshToken);
    if (!owner) return null;
    const token = digest(refreshToken);
    let isNew = false;
    const result = await this.recent.get(token, () => {
      isNew = true;
      return this.swap(owner, token);
    });
    if (isNew || !result) return result;

    const user = await this.users.findById(owner.userId);
    if (!user) return null;
    const session = owner.sessionId ? await this.sessions.findById(owner.sessionId) : null;
    // Logged out or refreshed again since then: the remembered tokens no longer count.
    const isCurrent = user.isDemo || session?.tokenHash === digest(result.refreshToken);
    return isCurrent ? { ...result, user: toUserProfile(user) } : this.swap(owner, token);
  }

  private async swap(
    { userId, sessionId }: RefreshTokenOwner,
    token: string,
  ): Promise<AuthSession | null> {
    const user = await this.users.findById(userId);
    if (user?.isDemo) return this.start(user);
    if (!user || !sessionId) return null;
    for (let attempt = 1; attempt <= MAX_ROTATE_ATTEMPTS; attempt++) {
      const session = await this.sessions.findById(sessionId);
      const replaced = session?.userId === userId && this.replacedToken(session, token);
      if (!replaced) return null;

      const pair = await this.tokens.issue(userId, sessionId);
      const saved = await this.sessions.replaceTokens(sessionId, session.tokenHash, {
        tokenHash: digest(pair.refreshToken),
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
  private replacedToken(
    { tokenHash, previousTokenHash, rotatedAt }: Session,
    token: string,
  ): Omit<SessionTokens, 'tokenHash'> | null {
    if (token === tokenHash) return { previousTokenHash: tokenHash, rotatedAt: new Date() };
    const isRecent = Date.now() - rotatedAt.getTime() <= REUSE_GRACE_MS;
    return token === previousTokenHash && isRecent ? { previousTokenHash, rotatedAt } : null;
  }
}
