import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { ResumeView } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { NotForDemoGuard } from '../../common/guards/not-for-demo.guard';
import { PdfUploadInterceptor } from '../../common/interceptors/pdf-upload.interceptor';
import { PasteResumeDto } from '../../core/application/resume/dtos/paste-resume.dto';
import { GetActiveResumeUseCase } from '../../core/application/resume/use-cases/get-active-resume.use-case';
import { PasteResumeUseCase } from '../../core/application/resume/use-cases/paste-resume.use-case';
import { UploadResumeUseCase } from '../../core/application/resume/use-cases/upload-resume.use-case';

@ApiTags('resumes')
@ApiBearerAuth()
@Controller('resumes')
export class ResumeController {
  constructor(
    private readonly uploadResume: UploadResumeUseCase,
    private readonly pasteResume: PasteResumeUseCase,
    private readonly getActiveResume: GetActiveResumeUseCase,
  ) {}

  // Parsing a PDF is CPU-heavy, so uploads get a lower limit than the global one.
  @Post('upload')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(NotForDemoGuard)
  @UseInterceptors(PdfUploadInterceptor)
  @ResponseMessage('Resume uploaded')
  @ApiOperation({ summary: 'Upload a PDF resume (max 2 MB); it becomes the active one' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  upload(
    @AuthUser() user: CurrentUser,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ResumeView> {
    return this.uploadResume.execute(
      user.id,
      file && { fileName: file.originalname, buffer: file.buffer },
    );
  }

  @Post('text')
  @UseGuards(NotForDemoGuard)
  @ResponseMessage('Resume saved')
  @ApiOperation({ summary: 'Paste resume text; it becomes the active one' })
  paste(@AuthUser() user: CurrentUser, @Body() dto: PasteResumeDto): Promise<ResumeView> {
    return this.pasteResume.execute(user.id, dto.text);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get the active resume' })
  active(@AuthUser() user: CurrentUser): Promise<ResumeView> {
    return this.getActiveResume.execute(user.id);
  }
}
