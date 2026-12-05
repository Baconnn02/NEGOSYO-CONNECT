import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'NegosyoConnect AI — Tagoloan Entrepreneurship Support',
        short_name: 'NegosyoConnect',
        description:
          'AI-Powered Business Idea Evaluation and Business Plan Generation System for the Municipality of Tagoloan.',
        theme_color: '#0f4c5c',
        background_color: '#f8fafc',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            // Never cache authenticated mutations or AI evaluations; require live internet
            urlPattern: /\/api\/v1\/(ideas|plans|ai|auth|admin|municipal|assistance|trainings|notifications|reports)/i,
            handler: 'NetworkOnly',
          },
          {
            // Allow graceful public config fallback when offline
            urlPattern: /\/api\/v1\/public\/config/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'public-config-cache',
              expiration: { maxEntries: 5, maxAgeSeconds: 86400 },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    host: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 15000,
    setupFiles: './src/test/setup.ts',
  },
});
