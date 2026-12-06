import { Route, Routes } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { useDataStore } from './store/DataStore'
import { DishesView } from './views/DishesView'
import { HistoryView } from './views/HistoryView'
import { HomeView } from './views/HomeView'
import { IngredientsView } from './views/IngredientsView'
import { PlanView } from './views/PlanView'

function App() {
  const { data, isLoading, error } = useDataStore()

  if (isLoading) {
    return <div className="flex h-full items-center justify-center text-ink-muted">加载中…</div>
  }

  if (error || !data) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-ink-muted">
        <p>数据加载失败，检查一下网络</p>
        <p className="text-xs">{error instanceof Error ? error.message : String(error)}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto min-h-full max-w-md pb-20">
      <Routes>
        <Route path="/" element={<HomeView />} />
        <Route path="/plan" element={<PlanView />} />
        <Route path="/dishes" element={<DishesView />} />
        <Route path="/ingredients" element={<IngredientsView />} />
        <Route path="/history" element={<HistoryView />} />
      </Routes>
      <BottomNav />
    </div>
  )
}

export default App
