export interface IPdfParser {
  /** @throws UnreadablePdfError when the file is damaged or password-protected. */
  extractText(buffer: Buffer): Promise<string>;
}
