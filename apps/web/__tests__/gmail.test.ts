import { describe, expect, it } from 'vitest';
import { gmailRepliesUrl } from '@/lib/gmail';

const search = (company: string, appliedAt: string | null = '2026-12-10T02:00:00.000Z') => {
  const url = gmailRepliesUrl({ company, appliedAt, createdAt: '2026-12-01T10:00:00.000Z' });
  expect(url).toMatch(/^https:\/\/mail\.google\.com\/mail\/#search\/[^/]+$/);
  return decodeURIComponent(url.split('#search/')[1] ?? '');
};

describe('gmailRepliesUrl', () => {
  it('searches for emails from others since the application', () => {
    expect(search('Acme')).toBe('"Acme" -from:me in:anywhere after:2026/12/09');
    expect(search('Acme', null)).toContain('after:2026/11/30');
  });

  it('uses the short company name and stays one search', () => {
    expect(search('Acme (Thailand) Co., Ltd.')).toContain('"Acme" ');
    expect(search('Northwind Labs Pte Ltd')).toContain('"Northwind Labs" ');
    expect(search('Costco')).toContain('"Costco" ');
    expect(search('A/B "Test" & Söhne')).toContain('"A/B Test & Söhne" ');
  });
});
