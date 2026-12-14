import { Injectable } from '@nestjs/common';
import { SessionService } from '../services/session.service';

/** Logs out this device. The user's other devices stay logged in. */
@Injectable()
export class LogoutUseCase {
  constructor(private readonly sessions: SessionService) {}

  /** The shared demo account has no session to end. */
  async execute(sessionId: string | undefined): Promise<void> {
    if (sessionId) await this.sessions.end(sessionId);
  }
}
