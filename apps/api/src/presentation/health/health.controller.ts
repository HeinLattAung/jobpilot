import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@jobpilot/shared';

/** Liveness probe used by Render and by the web app to wake a sleeping server. No DB access. */
@Controller('health')
export class HealthController {
  @Get()
  check(): HealthResponse {
    return { ok: true };
  }
}
