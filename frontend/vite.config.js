import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa' // Importar Plugin PWA

import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    basicSsl(),
    VitePWA({
      registerType: 'autoUpdate', // Se actualiza solo si hay nueva versión
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'SIRSI - Sistema Interno',
        short_name: 'SIRSI',
        description: 'Sistema de Reporte y Seguimiento de Incidencias',
        theme_color: '#800020', // Color Vino Institucional
        background_color: '#ffffff',
        display: 'standalone', // Se ve como App nativa (sin barra de navegador)
        icons: [
          {
            src: 'pwa-192x192.png', // Necesitaremos crear estos iconos luego
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        // Estrategia de Caché
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'], // Cachear todo lo estático
        runtimeCaching: [
          {
            // Cachear peticiones a la API (solo GET) para ver datos offline
            urlPattern: ({ url }) => url.pathname.startsWith('/api'),
            handler: 'NetworkFirst', // Intenta internet, si no hay, usa caché
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 // 1 día
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
