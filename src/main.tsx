import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import App from './App.tsx'
import './index.css'
import { DataStoreProvider } from './store/DataStore'

const queryClient = new QueryClient()

// 和 vite.config.ts 里的 BASE 保持一致（GitHub Pages 项目站点，路径带仓库名）
const BASENAME = '/chef/'

const updateSW = registerSW({ immediate: true })

// 手机上PWA经常只是被切到后台挂起，浏览器自己检查更新的时机不可控，
// 每次App重新回到前台时主动问一下有没有新版本
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    updateSW()
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <DataStoreProvider>
        <BrowserRouter basename={BASENAME}>
          <App />
        </BrowserRouter>
      </DataStoreProvider>
    </QueryClientProvider>
  </StrictMode>,
)
