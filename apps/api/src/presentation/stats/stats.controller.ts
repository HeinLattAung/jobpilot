import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import type { Stats } from '@jobpilot/shared';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { GetStatsUseCase } from '../../core/application/stats/use-cases/get-stats.use-case';

export class StatsQueryDto {
  @ApiPropertyOptional({ description: 'new Date().getTimezoneOffset(), e.g. -420 for Bangkok' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(-840)
  @Max(840)
  tzOffset?: number;
}

@ApiTags('stats')
@ApiBearerAuth()
@Controller('stats')
export class StatsController {
  constructor(private readonly getStats: GetStatsUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Dashboard numbers' })
  get(@AuthUser() user: CurrentUser, @Query() query: StatsQueryDto): Promise<Stats> {
    return this.getStats.execute(user.id, query.tzOffset);
  }
}
