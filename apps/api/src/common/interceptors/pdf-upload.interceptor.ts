import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
  PayloadTooLargeException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RESUME_MAX_FILE_BYTES } from '@jobpilot/shared';
import type { Observable } from 'rxjs';
import { AppBadRequestException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';

const MulterInterceptor = FileInterceptor('file', {
  // No storage option: files stay in memory and are never written to disk.
  limits: { fileSize: RESUME_MAX_FILE_BYTES, files: 1 },
  // Without this, names such as "résumé.pdf" are garbled.
  defParamCharset: 'utf8',
});

/** Reads one PDF from the multipart field `file` and reports upload problems as 400 INVALID_FILE. */
@Injectable()
export class PdfUploadInterceptor extends MulterInterceptor implements NestInterceptor {
  override async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    try {
      return await super.intercept(context, next);
    } catch (error) {
      if (!(error instanceof HttpException)) throw error;
      const message =
        error instanceof PayloadTooLargeException
          ? 'PDF must be 2 MB or smaller'
          : 'Upload one PDF in the "file" field';
      throw new AppBadRequestException(ErrorCode.INVALID_FILE, message);
    }
  }
}
