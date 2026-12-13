interface RequestWithIp {
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
}

/**
 * The visitor's address, used to count requests per person.
 *
 * Render serves every app through Cloudflare and its own proxies, so `req.ip` is one of those
 * proxies and strangers would share a limit. Cloudflare always sets this header itself and
 * replaces any value the visitor sends.
 */
export function clientIp(request: RequestWithIp, behindCloudflare: boolean): string {
  const header = behindCloudflare ? request.headers['cf-connecting-ip'] : undefined;
  return (typeof header === 'string' && header) || request.ip || 'unknown';
}
