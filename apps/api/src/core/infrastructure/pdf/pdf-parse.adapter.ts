import { Injectable, Logger } from '@nestjs/common';
import { PDFParse, PasswordException, VerbosityLevel } from 'pdf-parse';
import { UnreadablePdfError } from '../../domain/errors/unreadable-pdf.error';
import type { IPdfParser } from '../../domain/ports/pdf-parser.port';

/** Parsing runs on the main thread, so very long documents are cut off. No resume needs more. */
const MAX_PAGES = 20;

@Injectable()
export class PdfParseAdapter implements IPdfParser {
  private readonly logger = new Logger(PdfParseAdapter.name);

  async extractText(buffer: Buffer): Promise<string> {
    const parser = new PDFParse({
      data: new Uint8Array(buffer),
      verbosity: VerbosityLevel.ERRORS,
      isEvalSupported: false,
    });
    try {
      // The default page joiner adds "-- 1 of 2 --", which would end up in the resume.
      const { text } = await parser.getText({ first: MAX_PAGES, pageJoiner: '' });
      return text;
    } catch (error) {
      if (error instanceof PasswordException) throw new UnreadablePdfError('password-protected');
      // Log only the reason, never the content: resumes are personal data.
      this.logger.warn(`PDF parsing failed: ${error instanceof Error ? error.message : 'unknown'}`);
      throw new UnreadablePdfError('damaged');
    } finally {
      await parser.destroy();
    }
  }
}
