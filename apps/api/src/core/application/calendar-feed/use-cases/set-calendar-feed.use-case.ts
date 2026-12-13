import { randomBytes } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { CalendarFeedView } from '@jobpilot/shared';
import type { ICalendarFeedRepository } from '../../../domain/repositories/calendar-feed.repository';
import { toFeedView } from '../calendar-feed-view';

/** Turns the private link on with a new secret, so an older link stops working, or turns it off. */
@Injectable()
export class SetCalendarFeedUseCase {
  constructor(@Inject('ICalendarFeedRepository') private readonly feeds: ICalendarFeedRepository) {}

  async execute(userId: string, on: boolean): Promise<CalendarFeedView> {
    const token = on ? randomBytes(24).toString('base64url') : null;
    await this.feeds.setToken(userId, token);
    return toFeedView(token);
  }
}
