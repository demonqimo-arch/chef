import { Plus, Trash2, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CategoryChips } from '../components/CategoryChips'
import { DishFormSheet } from '../components/DishFormSheet'
import { ImportDishesSheet } from '../components/ImportDishesSheet'
import { PageHeader } from '../components/PageHeader'
import { addDishCategory, deleteDish, removeDishCategory } from '../lib/dataOps'
import { useDataStore } from '../store/DataStore'
import type { Dish } from '../types/appData'

export function DishesView() {
  const { data, mutate } = useDataStore()
  const [filter, setFilter] = useState<string[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingDish, setEditingDish] = useState<Dish | null>(null)
  const [importOpen, setImportOpen] = useState(false)

  const filteredDishes = useMemo(() => {
    if (!data) return []
    if (filter.length === 0) return data.dishes
    return data.dishes.filter((d) => d.categories.some((c) => filter.includes(c)))
  }, [data, filter])

  if (!data) return null

  return (
    <div className="space-y-4 px-4 py-4">
      <PageHeader
        title="菜谱目录"
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-muted"
            >
              <Upload size={14} /> 导入
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingDish(null)
                setSheetOpen(true)
              }}
              className="flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-medium text-white"
            >
              <Plus size={14} /> 新增
            </button>
          </div>
        }
      />

      <CategoryChips
        categories={data.dishCategories}
        selected={filter}
        mode="multi"
        onChange={setFilter}
        onAdd={(n) => void mutate((d) => addDishCategory(d, n))}
        onRemove={(n) => void mutate((d) => removeDishCategory(d, n))}
      />

      <div className="space-y-2">
        {filteredDishes.length === 0 && <p className="text-sm text-ink-muted">还没有菜品</p>}
        {filteredDishes.map((dish) => (
          <div key={dish.id} className="rounded-xl border border-line bg-surface p-3">
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingDish(dish)
                  setSheetOpen(true)
                }}
                className="flex-1 text-left"
              >
                <div className="font-medium">{dish.name}</div>
                {dish.categories.length > 0 && (
                  <div className="mt-1 text-xs text-ink-muted">{dish.categories.join(' · ')}</div>
                )}
                {dish.note && <div className="mt-1 text-xs text-ink-muted">{dish.note}</div>}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`删除菜品「${dish.name}」？`)) void mutate((d) => deleteDish(d, dish.id))
                }}
                className="shrink-0 text-ink-muted"
                aria-label="删除"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <DishFormSheet
        open={sheetOpen}
        editingDish={editingDish}
        onClose={() => {
          setSheetOpen(false)
          setEditingDish(null)
        }}
      />
      <ImportDishesSheet open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}
