import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'
import type { Plugin } from 'vite'

const path = (relative: string) => resolve(__dirname, relative)

const alias = {
  '@main': path('src/main'),
  '@shared': path('src/shared'),
  '@types': path('src/shared/types'),
  '@components': path('src/renderer/components'),
  '@consts': path('src/renderer/consts'),
  '@hooks': path('src/renderer/hooks'),
  '@utils': path('src/renderer/utils')
}

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'"
].join('; ')

/** Only in builds: the dev server needs inline scripts and a websocket */
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
      injectTo: 'head-prepend'
    }
  ]
})

export default defineConfig({
  main: { resolve: { alias } },
  preload: { resolve: { alias } },
  renderer: {
    resolve: { alias },
    plugins: [react(), tailwindcss(), contentSecurityPolicy()]
  }
})
