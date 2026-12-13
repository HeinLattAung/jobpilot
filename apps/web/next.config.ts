import type { NextConfig } from 'next';

// This value is built into the pages, so a missing one would silently point visitors at localhost.
if (process.env.VERCEL && !process.env.NEXT_PUBLIC_API_URL) {
  throw new Error('Set NEXT_PUBLIC_API_URL in the Vercel project settings (your Render URL)');
}

const nextConfig: NextConfig = {};

export default nextConfig;
