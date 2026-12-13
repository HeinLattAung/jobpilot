import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { HealthResponse } from '@jobpilot/shared';
import { SkipResponseWrap } from '../../common/decorators/response-message.decorator';

/** Liveness probe used by Render and by the web app to wake a sleeping server. No DB access. */
@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @SkipResponseWrap()
  @ApiOkResponse({ description: 'Always `{ "ok": true }` while the process is up.' })
  check(): HealthResponse {
    return { ok: true };
  }
}
