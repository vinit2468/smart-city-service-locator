
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'favicon.png',
        'icons.png'
      ],

      manifest: {
        name: 'Smart City Service Locator',
        short_nameid: 'Smart City',
        description:
          'Find nearby hospitals, police stations, pharmacies, ATMs and other essential city services.',

        theme_color: '#003049',
        background_color: '#ffffff',

        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        

        icons: [
  {
    src: '/pwa-192x192.png',
    sizes: '192x192',
    type: 'image/png',
    purpose: 'any'
  },
  {
    src: '/pwa-512x512.png',
    sizes: '512x512',
    type: 'image/png',
    purpose: 'any'
  }
],
      },

      workbox: {
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,woff2}'
        ],

        cleanupOutdatedCaches: true,
        clientsClaim: true,

        navigateFallback: '/index.html',

        runtimeCaching: [
          {
            urlPattern: /^https:\/\/[a-z0-9-]+\.tile\.openstreetmap\.org\/.*/i,

            handler: 'CacheFirst',

            options: {
              cacheName: 'openstreetmap-tiles',

              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 30 * 24 * 60 * 60
              },

              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ]
})
