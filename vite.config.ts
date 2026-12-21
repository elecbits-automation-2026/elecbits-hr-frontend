import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Vite config. The aliases mirror tsconfig `paths`, both must list the same
 * entries or imports resolve in the editor but fail in the build (or vice
 * versa). Tailwind v4 runs as a Vite plugin; there is no tailwind.config.js.
 */
const src = (p: string) => fileURLToPath(new URL(`./src/${p}`, import.meta.url));

/**
 * The same baseline headers vercel.json sends in production, so a problem they cause shows
 * up in development first. The CSP lives only in vercel.json: the dev server's hot reload
 * needs inline scripts and a websocket the production policy doesn't allow.
 */
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)',
};

/** Long-lived vendor code in its own chunks, so an app deploy doesn't bust their cache. */
const vendorChunk = (id: string): string | undefined => {
  if (!id.includes('node_modules')) return undefined;
  if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
  if (id.includes('node_modules/react-router')) return 'router';
  if (id.includes('node_modules/@tanstack/')) return 'query';
  return 'vendor';
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@assets': src('assets'),
      '@components': src('components'),
      '@configs': src('configs'),
      '@constants': src('constants'),
      '@hooks': src('hooks'),
      '@layouts': src('layouts'),
      '@pages': src('pages'),
      '@providers': src('providers'),
      '@routes': src('routes'),
      '@services': src('services'),
      '@store': src('store'),
      // `@typeDefs`, not `@types`: that would shadow the @types/* packages TypeScript
      // reads ambient declarations from.
      '@typeDefs': src('types'),
      '@utils': src('utils'),
    },
  },
  build: {
    // Maps are written but not linked from the bundle: readable for debugging a production
    // stack trace, never fetched by browsers.
    sourcemap: 'hidden',
    rollupOptions: {
      output: { manualChunks: vendorChunk },
    },
  },
  server: {
    port: 5173,
    headers: securityHeaders,
  },
  preview: {
    headers: securityHeaders,
  },
});
