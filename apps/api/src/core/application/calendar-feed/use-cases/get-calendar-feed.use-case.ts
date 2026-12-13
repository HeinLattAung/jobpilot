import { Inject, Injectable } from '@nestjs/common';
import type { CalendarFeedView } from '@jobpilot/shared';
import type { ICalendarFeedRepository } from '../../../domain/repositories/calendar-feed.repository';
import { toFeedView } from '../calendar-feed-view';

@Injectable()
export class GetCalendarFeedUseCase {
  constructor(@Inject('ICalendarFeedRepository') private readonly feeds: ICalendarFeedRepository) {}

  async execute(userId: string): Promise<CalendarFeedView> {
    return toFeedView(await this.feeds.getToken(userId));
  }
}
