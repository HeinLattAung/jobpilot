export class UnreadablePdfError extends Error {
  constructor(readonly reason: 'damaged' | 'password-protected') {
    super(`PDF is ${reason}`);
    this.name = 'UnreadablePdfError';
  }
}
