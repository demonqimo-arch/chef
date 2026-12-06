import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// 部署成 GitHub Pages 的"项目站点"（https://demonqimo-arch.github.io/chef/），
// 不是根域名的用户站点，所以 base 需要带上仓库名这段路径
const BASE = '/chef/'

// https://vite.dev/config/
export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: '年度最佳厨师',
        short_name: '年度最佳厨师',
        description: '家庭排餐计划 + 食材保质期管理',
        theme_color: '#e87a3e',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: BASE,
        scope: BASE,
        icons: [
          { src: 'icons/app-icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/app-icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
})
