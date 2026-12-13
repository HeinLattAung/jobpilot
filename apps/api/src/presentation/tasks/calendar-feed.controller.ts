import { Controller, Delete, Get, Header, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { CalendarFeedView } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import {
  ResponseMessage,
  SkipResponseWrap,
} from '../../common/decorators/response-message.decorator';
import { NotForDemoGuard } from '../../common/guards/not-for-demo.guard';
import { GetCalendarFeedUseCase } from '../../core/application/calendar-feed/use-cases/get-calendar-feed.use-case';
import { ReadCalendarFeedUseCase } from '../../core/application/calendar-feed/use-cases/read-calendar-feed.use-case';
import { SetCalendarFeedUseCase } from '../../core/application/calendar-feed/use-cases/set-calendar-feed.use-case';

@ApiTags('calendar')
@Controller()
export class CalendarFeedController {
  constructor(
    private readonly getFeed: GetCalendarFeedUseCase,
    private readonly setFeed: SetCalendarFeedUseCase,
    private readonly readFeed: ReadCalendarFeedUseCase,
  ) {}

  @Get('calendar-feed')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the private calendar link, if it is on' })
  get(@AuthUser() user: CurrentUser): Promise<CalendarFeedView> {
    return this.getFeed.execute(user.id);
  }

  @Post('calendar-feed')
  @ApiBearerAuth()
  @UseGuards(NotForDemoGuard)
  @ResponseMessage('Calendar link made')
  @ApiOperation({ summary: 'Make a new private calendar link; an older one stops working' })
  create(@AuthUser() user: CurrentUser): Promise<CalendarFeedView> {
    return this.setFeed.execute(user.id, true);
  }

  @Delete('calendar-feed')
  @ApiBearerAuth()
  @UseGuards(NotForDemoGuard)
  @ResponseMessage('Calendar link turned off')
  @ApiOperation({ summary: 'Turn the private calendar link off' })
  remove(@AuthUser() user: CurrentUser): Promise<CalendarFeedView> {
    return this.setFeed.execute(user.id, false);
  }

  /** Calendar apps cannot log in, so the secret in the address is the key. */
  @Get('calendar/:token.ics')
  @Public()
  @SkipResponseWrap()
  @Header('Content-Type', 'text/calendar; charset=utf-8')
  @Header('Cache-Control', 'private, no-store')
  @ApiOperation({ summary: 'The calendar file behind the private link' })
  read(@Param('token') token: string): Promise<string> {
    return this.readFeed.execute(token);
  }
}
