import { Inject, Injectable } from '@nestjs/common';
import { RESUME_MIN_CHARS, resumeContentLength, type ResumeView } from '@jobpilot/shared';
import { AppBadRequestException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { cleanResumeText, toResumeView } from '../resume-text';

@Injectable()
export class PasteResumeUseCase {
  constructor(@Inject('IResumeRepository') private readonly resumes: IResumeRepository) {}

  async execute(userId: string, rawText: string): Promise<ResumeView> {
    const text = cleanResumeText(rawText);
    if (resumeContentLength(text) < RESUME_MIN_CHARS) {
      throw new AppBadRequestException(
        ErrorCode.RESUME_TOO_SHORT,
        `Resume is too short — paste at least ${RESUME_MIN_CHARS} characters`,
      );
    }
    return toResumeView(await this.resumes.createActive({ userId, fileName: null, text }));
  }
}
