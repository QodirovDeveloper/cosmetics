/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type ProxyOptions } from 'vite'

/* One project, two apps that share shared/: `vite` — the Mini App (miniapp/), `vite --mode admin` — the admin panel
   (admin/), `vitest` — the *.test.ts files of both. The backend's CORS is open only to the two deployed addresses,
   so in development /api and /media go through this dev server. */
const API_ORIGIN = 'https://api.cosmetics.memortech.uz'
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

const proxy: ProxyOptions = {
  target: API_ORIGIN,
  changeOrigin: true,
  /* without Origin the backend treats it as a same-site call instead of a CORS one from localhost */
  configure: p => p.on('proxyReq', req => req.removeHeader('origin')),
}

export default defineConfig(({ mode }) => {
  const app = mode === 'admin' ? 'admin' : 'miniapp'
  const port = app === 'admin' ? 5671 : 5670
  return {
    root: here(`./${app}`),
    envDir: here('.'),
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@shared': here('./shared') } },
    build: { outDir: here(`./dist/${app}`), emptyOutDir: true },
    server: { port, strictPort: true, proxy: { '/api': proxy, '/media': proxy } },
    preview: { port: port + 2, strictPort: true },
    /* tests run in Tashkent time, so a date read in the phone's zone instead of UTC fails on any machine */
    test: { root: here('.'), include: ['{shared,miniapp/src,admin/src}/**/*.test.ts'], env: { TZ: 'Asia/Tashkent' } },
  }
})
