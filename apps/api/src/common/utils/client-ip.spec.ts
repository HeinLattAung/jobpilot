import { clientIp } from './client-ip';

describe('clientIp', () => {
  const request = { ip: '10.0.0.1', headers: { 'cf-connecting-ip': '203.0.113.7' } };

  it('uses the address from Cloudflare in production', () => {
    expect(clientIp(request, true)).toBe('203.0.113.7');
    expect(clientIp({ ip: '10.0.0.1', headers: {} }, true)).toBe('10.0.0.1');
  });

  it('ignores the header elsewhere, where anyone could set it', () => {
    expect(clientIp(request, false)).toBe('10.0.0.1');
  });
});
