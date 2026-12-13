import { Inject, Injectable } from '@nestjs/common';
import type { ResumeView } from '@jobpilot/shared';
import { AppNotFoundException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { toResumeView } from '../resume-text';

@Injectable()
export class GetActiveResumeUseCase {
  constructor(@Inject('IResumeRepository') private readonly resumes: IResumeRepository) {}

  async execute(userId: string): Promise<ResumeView> {
    const resume = await this.resumes.findActive(userId);
    if (!resume) {
      throw new AppNotFoundException(ErrorCode.NO_ACTIVE_RESUME, 'You have not added a resume yet');
    }
    return toResumeView(resume);
  }
}
