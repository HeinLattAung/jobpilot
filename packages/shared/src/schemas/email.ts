import type { EmailKind, Tone } from '../enums';

export const EMAIL_LIMITS = { notes: 1000, receivedMin: 10, received: 5000 } as const;

export interface EmailInput {
  kind: EmailKind;
  tone: Tone;
  /** What the user wants to say, in their own words. May be empty. */
  notes: string;
  /** The email from the company, only for a REPLY. */
  received?: string;
}

export interface EmailView {
  subject: string;
  body: string;
}
