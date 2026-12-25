import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'GRIMOIRE VEIL — RPG Pomodoro จอมเวทย์',
        short_name: 'Grimoire Veil',
        description: 'เกม RPG Pomodoro จอมเวทย์สำหรับโฟกัส อ่านหนังสือ ปราบบอส และอัปเลเวล ทำงานออฟไลน์ 100%',
        theme_color: '#fbf7ee',
        background_color: '#fbf7ee',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'th',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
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
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff,woff2}'],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/audio\/bgm\/.*\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'grimoire-bgm-audio',
              expiration: {
                maxEntries: 40,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              rangeRequests: true,
            },
          },
          {
            urlPattern: /\/audio\/ambient\/.*\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'grimoire-ambient-audio',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              rangeRequests: true,
            },
          },
        ],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
