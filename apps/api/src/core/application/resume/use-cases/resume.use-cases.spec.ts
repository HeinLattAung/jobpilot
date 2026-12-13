import { RESUME_MAX_CHARS, RESUME_MAX_FILE_BYTES } from '@jobpilot/shared';
import { InMemoryResumeRepository } from '../../../../../test/fakes/in-memory-resume.repository';
import { UnreadablePdfError } from '../../../domain/errors/unreadable-pdf.error';
import { GetActiveResumeUseCase } from './get-active-resume.use-case';
import { PasteResumeUseCase } from './paste-resume.use-case';
import { UploadResumeUseCase } from './upload-resume.use-case';

const LONG_TEXT = 'Full stack developer. '.repeat(20).trim();
const PDF = { fileName: 'cv.pdf', buffer: Buffer.from('%PDF-1.7 fake') };

function setup(extractText: () => Promise<string> = async () => LONG_TEXT) {
  const resumes = new InMemoryResumeRepository();
  const parser = { extractText: jest.fn(extractText) };
  return {
    resumes,
    parser,
    upload: new UploadResumeUseCase(resumes, parser),
    paste: new PasteResumeUseCase(resumes),
    getActive: new GetActiveResumeUseCase(resumes),
  };
}

describe('UploadResumeUseCase', () => {
  const invalidFile = { code: 'INVALID_FILE', status: 400 };

  it('saves the extracted text as the active resume', async () => {
    const { upload, getActive } = setup();
    const saved = await upload.execute('u1', PDF);
    expect(saved).toMatchObject({ fileName: 'cv.pdf', text: LONG_TEXT });
    await expect(getActive.execute('u1')).resolves.toEqual(saved);
  });

  it('rejects missing, oversized and non-PDF files without parsing them', async () => {
    const { upload, parser } = setup();
    const big = Buffer.concat([PDF.buffer, Buffer.alloc(RESUME_MAX_FILE_BYTES)]);
    const notPdf = Buffer.from('PK zip file renamed to .pdf');
    await expect(upload.execute('u1', undefined)).rejects.toMatchObject(invalidFile);
    await expect(upload.execute('u1', { ...PDF, buffer: big })).rejects.toMatchObject(invalidFile);
    await expect(upload.execute('u1', { ...PDF, buffer: notPdf })).rejects.toMatchObject(
      invalidFile,
    );
    expect(parser.extractText).not.toHaveBeenCalled();
  });

  it('explains damaged and password-protected files', async () => {
    const failing = (reason: 'damaged' | 'password-protected') =>
      setup(() => Promise.reject(new UnreadablePdfError(reason))).upload.execute('u1', PDF);
    await expect(failing('damaged')).rejects.toMatchObject({
      ...invalidFile,
      message: expect.stringContaining('could not be opened'),
    });
    await expect(failing('password-protected')).rejects.toMatchObject({
      ...invalidFile,
      message: expect.stringContaining('password-protected'),
    });
  });

  it('rejects PDFs with too little text and keeps the current resume', async () => {
    const { upload, paste, getActive } = setup(async () => 'Scanned page');
    const current = await paste.execute('u1', LONG_TEXT);
    await expect(upload.execute('u1', PDF)).rejects.toMatchObject({
      code: 'RESUME_TOO_SHORT',
      status: 400,
      message: 'Could not read enough text — try pasting it',
    });
    await expect(getActive.execute('u1')).resolves.toEqual(current);
  });

  it('rejects PDFs with far too much text', async () => {
    const { upload } = setup(async () => 'a'.repeat(RESUME_MAX_CHARS + 1));
    await expect(upload.execute('u1', PDF)).rejects.toMatchObject(invalidFile);
  });
});

describe('PasteResumeUseCase', () => {
  it('removes control characters that PostgreSQL rejects and keeps line breaks', async () => {
    const { paste } = setup();
    const saved = await paste.execute('u1', `  Ada\u0000 Lovelace\r\n\r\n\r\n\r\n${LONG_TEXT}  `);
    expect(saved.text).toBe(`Ada Lovelace\n\n${LONG_TEXT}`);
    expect(saved.fileName).toBeNull();
  });

  it('rejects short text, even when padded with spaces', async () => {
    const { paste } = setup();
    await expect(paste.execute('u1', `Ada${' '.repeat(300)}Dev`)).rejects.toMatchObject({
      code: 'RESUME_TOO_SHORT',
      status: 400,
    });
  });

  it('makes the newest resume active and keeps the older one', async () => {
    const { paste, getActive, resumes } = setup();
    await paste.execute('u1', `First. ${LONG_TEXT}`);
    const second = await paste.execute('u1', `Second. ${LONG_TEXT}`);
    await expect(getActive.execute('u1')).resolves.toEqual(second);
    expect(resumes.resumes.map((r) => r.isActive)).toEqual([false, true]);
  });
});

describe('GetActiveResumeUseCase', () => {
  it("returns NO_ACTIVE_RESUME, never another user's resume", async () => {
    const { paste, getActive } = setup();
    await paste.execute('u1', LONG_TEXT);
    await expect(getActive.execute('u2')).rejects.toMatchObject({
      code: 'NO_ACTIVE_RESUME',
      status: 404,
    });
  });
});
