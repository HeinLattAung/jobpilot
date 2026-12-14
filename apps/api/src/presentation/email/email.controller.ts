import { Body, Controller, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { EmailView } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { EmailDto } from '../../core/application/email/dtos/email.dto';
import { WriteEmailUseCase } from '../../core/application/email/use-cases/write-email.use-case';

@ApiTags('email')
@ApiBearerAuth()
@Controller('jobs/:id/email')
export class EmailController {
  constructor(private readonly writeEmail: WriteEmailUseCase) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage('Email ready')
  @ApiOperation({ summary: 'Write an email to the company; it is neither saved nor sent' })
  write(
    @AuthUser() user: CurrentUser,
    @Param('id') jobId: string,
    @Body() dto: EmailDto,
  ): Promise<EmailView> {
    return this.writeEmail.execute(user.id, jobId, dto);
  }
}
