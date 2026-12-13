import { Transform } from 'class-transformer';

/** Trims text and removes control characters; PostgreSQL rejects NUL bytes, which pasted text can contain. */
export function cleanText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{Cc}\n\t]/gu, '')
    .trim();
}

/** DTO decorator that applies `cleanText` before validation. */
export const CleanText = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? cleanText(value) : value,
  );

/** Like `CleanText`, and turns an empty form input into null. */
export const CleanOptionalText = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? cleanText(value) || null : value,
  );
