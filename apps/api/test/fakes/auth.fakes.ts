import type { IHasher } from '../../src/core/domain/ports/hasher.port';
import type {
  ITokenService,
  RefreshTokenOwner,
  TokenPair,
} from '../../src/core/domain/ports/token-service.port';

/** Fast and readable stand-in for bcrypt. */
export class FakeHasher implements IHasher {
  async hash(value: string): Promise<string> {
    return `hashed:${value}`;
  }

  async compare(value: string, hash: string): Promise<boolean> {
    return hash === `hashed:${value}`;
  }
}

/** Issues `refresh:<userId>:<sessionId>:<n>`; anything else is treated as invalid. */
export class FakeTokenService implements ITokenService {
  private count = 0;

  async issue(userId: string, sessionId = ''): Promise<TokenPair> {
    this.count += 1;
    return {
      accessToken: `access:${userId}:${this.count}`,
      refreshToken: `refresh:${userId}:${sessionId}:${this.count}`,
    };
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenOwner | null> {
    const [, userId, sessionId] = /^refresh:([^:]+):([^:]*):\d+$/.exec(token) ?? [];
    return userId ? { userId, sessionId: sessionId || undefined } : null;
  }
}
