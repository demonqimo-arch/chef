import { addDays, format, parseISO } from 'date-fns'
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DishPickerSheet } from '../components/DishPickerSheet'
import { PageHeader } from '../components/PageHeader'
import { todayStr } from '../lib/dateMath'
import { useDataStore } from '../store/DataStore'

export function PlanView() {
  const { data } = useDataStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [pickerOpen, setPickerOpen] = useState(false)
  const date = searchParams.get('date') ?? todayStr()

  if (!data) return null

  function setDate(next: string) {
    setSearchParams({ date: next })
  }

  const entry = data.mealPlan.find((e) => e.date === date)
  const dishById = new Map(data.dishes.map((d) => [d.id, d]))
  const isToday = date === todayStr()

  return (
    <div className="space-y-4 px-4 py-4">
      <PageHeader title="排餐计划" />

      <div className="flex items-center justify-between rounded-xl border border-line bg-surface p-3">
        <button
          type="button"
          onClick={() => setDate(format(addDays(parseISO(date), -1), 'yyyy-MM-dd'))}
          className="p-1 text-ink-muted"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="text-center">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-sm font-medium"
          />
          {isToday && <div className="text-xs text-accent">今天</div>}
        </div>
        <button
          type="button"
          onClick={() => setDate(format(addDays(parseISO(date), 1), 'yyyy-MM-dd'))}
          className="p-1 text-ink-muted"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="space-y-2">
        {entry && entry.dishIds.length > 0 ? (
          entry.dishIds.map((id) => {
            const dish = dishById.get(id)
            if (!dish) return null
            return (
              <div key={id} className="rounded-xl border border-line bg-surface p-3">
                <div className="font-medium">{dish.name}</div>
                {dish.categories.length > 0 && (
                  <div className="mt-1 text-xs text-ink-muted">{dish.categories.join(' · ')}</div>
                )}
              </div>
            )
          })
        ) : (
          <p className="text-sm text-ink-muted">这天还没安排菜</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setPickerOpen(true)}
        className="flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-line py-2 text-sm text-ink-muted"
      >
        <Pencil size={14} /> 安排这天要做的菜
      </button>

      <DishPickerSheet open={pickerOpen} date={date} onClose={() => setPickerOpen(false)} />
    </div>
  )
}
