import { Inject, Injectable } from '@nestjs/common';
import {
  RESUME_MAX_CHARS,
  RESUME_MAX_FILE_BYTES,
  RESUME_MIN_CHARS,
  resumeContentLength,
  type ResumeView,
} from '@jobpilot/shared';
import { AppBadRequestException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import { UnreadablePdfError } from '../../../domain/errors/unreadable-pdf.error';
import type { IPdfParser } from '../../../domain/ports/pdf-parser.port';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { cleanResumeText, toResumeView } from '../resume-text';

const FILE_NAME_MAX_LENGTH = 255;

export interface UploadedPdf {
  fileName: string;
  buffer: Buffer;
}

@Injectable()
export class UploadResumeUseCase {
  constructor(
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IPdfParser') private readonly pdf: IPdfParser,
  ) {}

  async execute(userId: string, file: UploadedPdf | undefined): Promise<ResumeView> {
    if (!file) throw invalidFile('Choose a PDF file to upload');
    if (file.buffer.length > RESUME_MAX_FILE_BYTES)
      throw invalidFile('PDF must be 2 MB or smaller');
    // Check the content itself: the file name and MIME type are chosen by the sender.
    if (!file.buffer.subarray(0, 1024).includes('%PDF-')) {
      throw invalidFile('Only PDF files are supported');
    }

    const text = cleanResumeText(await this.extractText(file.buffer));
    if (resumeContentLength(text) < RESUME_MIN_CHARS) {
      throw new AppBadRequestException(
        ErrorCode.RESUME_TOO_SHORT,
        'Could not read enough text — try pasting it',
      );
    }
    if (text.length > RESUME_MAX_CHARS) {
      throw invalidFile('This PDF has too much text for a resume — try a shorter one');
    }

    const fileName = cleanResumeText(file.fileName).slice(0, FILE_NAME_MAX_LENGTH);
    return toResumeView(await this.resumes.createActive({ userId, fileName, text }));
  }

  private async extractText(buffer: Buffer): Promise<string> {
    try {
      return await this.pdf.extractText(buffer);
    } catch (error) {
      if (error instanceof UnreadablePdfError) {
        throw invalidFile(
          error.reason === 'password-protected'
            ? 'This PDF is password-protected — upload one without a password'
            : 'This PDF could not be opened — try exporting it again',
        );
      }
      throw error;
    }
  }
}

function invalidFile(message: string): AppBadRequestException {
  return new AppBadRequestException(ErrorCode.INVALID_FILE, message);
}
