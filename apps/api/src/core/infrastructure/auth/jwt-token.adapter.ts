import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Env } from '../../../common/config/env.validation';
import type {
  ITokenService,
  RefreshTokenOwner,
  TokenPair,
} from '../../domain/ports/token-service.port';

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';

@Injectable()
export class JwtTokenAdapter implements ITokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async issue(userId: string, sessionId?: string): Promise<TokenPair> {
    const payload = { sub: userId, ...(sessionId && { sid: sessionId }) };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.get('JWT_ACCESS_SECRET', { infer: true }),
        expiresIn: ACCESS_TOKEN_TTL,
      }),
      this.jwt.signAsync(payload, {
        secret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
        expiresIn: REFRESH_TOKEN_TTL,
        // Keeps two tokens issued in the same second different.
        jwtid: randomUUID(),
      }),
    ]);
    return { accessToken, refreshToken };
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenOwner | null> {
    try {
      const { sub, sid } = await this.jwt.verifyAsync<{ sub: string; sid?: string }>(token, {
        secret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
        algorithms: ['HS256'],
      });
      return { userId: sub, sessionId: sid };
    } catch {
      return null;
    }
  }
}
