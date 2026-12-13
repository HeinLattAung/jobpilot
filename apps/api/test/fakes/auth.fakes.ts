import type { IHasher } from '../../src/core/domain/ports/hasher.port';
import type { ITokenService, TokenPair } from '../../src/core/domain/ports/token-service.port';

/** Fast and readable stand-in for bcrypt. */
export class FakeHasher implements IHasher {
  async hash(value: string): Promise<string> {
    return `hashed:${value}`;
  }

  async compare(value: string, hash: string): Promise<boolean> {
    return hash === `hashed:${value}`;
  }
}

/** Issues `refresh:<userId>:<n>`; anything else is treated as invalid. */
export class FakeTokenService implements ITokenService {
  private count = 0;

  async issue(userId: string): Promise<TokenPair> {
    this.count += 1;
    return {
      accessToken: `access:${userId}:${this.count}`,
      refreshToken: `refresh:${userId}:${this.count}`,
    };
  }

  async verifyRefreshToken(token: string): Promise<string | null> {
    return /^refresh:([^:]+):\d+$/.exec(token)?.[1] ?? null;
  }
}
