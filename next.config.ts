import type { NextConfig } from 'next';

const db = process.env.NEXT_PUBLIC_SUPABASE_URL, dev = process.env.NODE_ENV !== 'production';
// Next.js puts small inline scripts in static pages, so 'unsafe-inline' stays. No other host may supply code.
const csp = ["default-src 'self'", `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", `connect-src 'self'${db ? ` ${new URL(db).origin}` : ''}${dev ? ' ws:' : ''}`, "worker-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join('; ');
const config: NextConfig = {
  // Pages named page.dev.tsx exist only while developing.
  pageExtensions: dev ? ['dev.tsx', 'tsx', 'ts'] : ['tsx', 'ts'],
  reactStrictMode: true, outputFileTracingRoot: import.meta.dirname, poweredByHeader: false, devIndicators: false,
  headers: async () => [{ source: '/:path*', headers: [{ key: 'Content-Security-Policy', value: csp }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'no-referrer' }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), payment=()' }, { key: 'Strict-Transport-Security', value: 'max-age=31536000' }] }, { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }],
};
export default config;
