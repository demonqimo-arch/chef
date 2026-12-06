import { useEffect, useState } from 'react'
import { setMealPlanDishes } from '../lib/dataOps'
import { useDataStore } from '../store/DataStore'
import { MEAL_SLOT_LABELS, type MealSlot } from '../types/appData'
import { Sheet } from './Sheet'

interface Props {
  open: boolean
  date: string
  slot: MealSlot
  onClose: () => void
}

export function DishPickerSheet({ open, date, slot, onClose }: Props) {
  const { data, mutate } = useDataStore()
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    if (open && data) {
      const entry = data.mealPlan.find((e) => e.date === date)
      setSelected(entry?.meals[slot] ?? [])
    }
  }, [open, date, slot, data])

  if (!data) return null

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function handleSave() {
    void mutate((d) => setMealPlanDishes(d, date, slot, selected))
    onClose()
  }

  return (
    <Sheet open={open} title={`选择${MEAL_SLOT_LABELS[slot]}要做的菜`} onClose={onClose}>
      <div className="max-h-[50vh] space-y-2 overflow-y-auto">
        {data.dishes.length === 0 && <p className="text-sm text-ink-muted">还没有菜品，先去"菜谱"里添加几个</p>}
        {data.dishes.map((dish) => (
          <label key={dish.id} className="flex items-center gap-2 rounded-xl border border-line p-2 text-sm">
            <input type="checkbox" checked={selected.includes(dish.id)} onChange={() => toggle(dish.id)} />
            <span className="flex-1">{dish.name}</span>
            <span className="text-xs text-ink-muted">{dish.categories.join(' ')}</span>
          </label>
        ))}
      </div>
      <div className="mt-5 flex gap-3">
        <button onClick={onClose} className="flex-1 rounded-xl bg-canvas py-2 text-sm font-medium text-ink-muted">
          取消
        </button>
        <button onClick={handleSave} className="flex-1 rounded-xl bg-accent py-2 text-sm font-medium text-white">
          保存
        </button>
      </div>
    </Sheet>
  )
}
