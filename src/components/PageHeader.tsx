import type { ReactNode } from 'react'
import { useDataStore } from '../store/DataStore'

interface Props {
  title: string
  action?: ReactNode
  logo?: string
}

export function PageHeader({ title, action, logo }: Props) {
  const { isSaving, saveError } = useDataStore()
  return (
    <header className="sticky top-0 z-10 -mx-4 border-b border-line bg-surface/90 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          {logo && <img src={logo} alt="" className="h-10 w-10 rounded-full" />}
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {isSaving && <span className="text-xs text-ink-muted">保存中…</span>}
          {action}
        </div>
      </div>
      {saveError && <p className="px-4 pb-2 text-xs text-danger">{saveError}</p>}
    </header>
  )
}
