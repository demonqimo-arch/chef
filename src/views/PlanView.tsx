import { addDays, format, parseISO } from 'date-fns'
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DishPickerSheet } from '../components/DishPickerSheet'
import { PageHeader } from '../components/PageHeader'
import { todayStr } from '../lib/dateMath'
import { useDataStore } from '../store/DataStore'
import { MEAL_SLOTS, MEAL_SLOT_LABELS, type MealSlot } from '../types/appData'

export function PlanView() {
  const { data } = useDataStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [pickerSlot, setPickerSlot] = useState<MealSlot | null>(null)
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

      <div className="space-y-3">
        {MEAL_SLOTS.map((slot) => {
          const dishIds = entry?.meals[slot] ?? []
          return (
            <div key={slot} className="rounded-xl border border-line bg-surface p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{MEAL_SLOT_LABELS[slot]}</span>
                <button
                  type="button"
                  onClick={() => setPickerSlot(slot)}
                  className="flex items-center gap-1 text-xs text-accent"
                >
                  <Pencil size={12} /> 安排
                </button>
              </div>
              {dishIds.length > 0 ? (
                <div className="mt-2 space-y-1">
                  {dishIds.map((id) => {
                    const dish = dishById.get(id)
                    if (!dish) return null
                    return (
                      <div key={id} className="text-sm">
                        {dish.name}
                        {dish.categories.length > 0 && (
                          <span className="ml-2 text-xs text-ink-muted">{dish.categories.join(' · ')}</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-2 text-sm text-ink-muted">还没安排</p>
              )}
            </div>
          )
        })}
      </div>

      {pickerSlot && (
        <DishPickerSheet open date={date} slot={pickerSlot} onClose={() => setPickerSlot(null)} />
      )}
    </div>
  )
}
