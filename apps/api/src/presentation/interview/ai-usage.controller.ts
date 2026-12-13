import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AiUsageView } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { AiQuotaService } from '../../core/application/ai-quota/ai-quota.service';

@ApiTags('ai-usage')
@ApiBearerAuth()
@Controller('ai-usage')
export class AiUsageController {
  constructor(private readonly quota: AiQuotaService) {}

  @Get()
  @ApiOperation({ summary: "Today's AI requests and the daily limit" })
  get(@AuthUser() user: CurrentUser): Promise<AiUsageView> {
    return this.quota.get(user.id);
  }
}
