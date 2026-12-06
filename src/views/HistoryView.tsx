import { format, parseISO } from 'date-fns'
import { useMemo, useState } from 'react'
import { CategoryChips } from '../components/CategoryChips'
import { PageHeader } from '../components/PageHeader'
import { addDishCategory, removeDishCategory } from '../lib/dataOps'
import { todayStr } from '../lib/dateMath'
import { useDataStore } from '../store/DataStore'
import type { Dish } from '../types/appData'

export function HistoryView() {
  const { data, mutate } = useDataStore()
  const [filter, setFilter] = useState<string[]>([])

  const filteredEntries = useMemo(() => {
    if (!data) return []
    const today = todayStr()
    const dishById = new Map(data.dishes.map((d) => [d.id, d]))
    return data.mealPlan
      .filter((e) => e.date < today)
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .map((entry) => ({
        date: entry.date,
        dishes: entry.dishIds.map((id) => dishById.get(id)).filter((d): d is Dish => !!d),
      }))
      .filter((entry) => filter.length === 0 || entry.dishes.some((d) => d.categories.some((c) => filter.includes(c))))
  }, [data, filter])

  if (!data) return null

  return (
    <div className="space-y-4 px-4 py-4">
      <PageHeader title="历史记录" />

      <CategoryChips
        categories={data.dishCategories}
        selected={filter}
        mode="multi"
        onChange={setFilter}
        onAdd={(n) => void mutate((d) => addDishCategory(d, n))}
        onRemove={(n) => void mutate((d) => removeDishCategory(d, n))}
      />

      <div className="space-y-2">
        {filteredEntries.length === 0 && <p className="text-sm text-ink-muted">还没有历史记录</p>}
        {filteredEntries.map((entry) => (
          <div key={entry.date} className="rounded-xl border border-line bg-surface p-3">
            <div className="text-xs text-ink-muted">{format(parseISO(entry.date), 'yyyy年MM月dd日')}</div>
            <div className="mt-1 text-sm">{entry.dishes.map((d) => d.name).join('、') || '（菜品已被删除）'}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
