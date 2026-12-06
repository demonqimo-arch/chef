import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CategoryChips } from '../components/CategoryChips'
import { IngredientFormSheet } from '../components/IngredientFormSheet'
import { IngredientListItem } from '../components/IngredientListItem'
import { PageHeader } from '../components/PageHeader'
import {
  addIngredientCategory,
  adjustIngredientQuantity,
  deleteIngredient,
  removeIngredientCategory,
} from '../lib/dataOps'
import { daysUntil } from '../lib/dateMath'
import { useDataStore } from '../store/DataStore'
import type { Ingredient } from '../types/appData'

function sortKey(i: Ingredient): number {
  return i.main.endDate ? daysUntil(i.main.endDate) : Number.POSITIVE_INFINITY
}

export function IngredientsView() {
  const { data, mutate } = useDataStore()
  const [filter, setFilter] = useState<string[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null)

  const sorted = useMemo(() => {
    if (!data) return []
    const list = filter.length === 0 ? data.ingredients : data.ingredients.filter((i) => filter.includes(i.category))
    return [...list].sort((a, b) => sortKey(a) - sortKey(b))
  }, [data, filter])

  if (!data) return null

  return (
    <div className="space-y-4 px-4 py-4">
      <PageHeader
        title="食材 / 调味料"
        action={
          <button
            type="button"
            onClick={() => {
              setEditingIngredient(null)
              setSheetOpen(true)
            }}
            className="flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-medium text-white"
          >
            <Plus size={14} /> 新增
          </button>
        }
      />

      <CategoryChips
        categories={data.ingredientCategories}
        selected={filter}
        mode="multi"
        onChange={setFilter}
        onAdd={(n) => void mutate((d) => addIngredientCategory(d, n))}
        onRemove={(n) => void mutate((d) => removeIngredientCategory(d, n))}
      />

      <div className="space-y-2">
        {sorted.length === 0 && <p className="text-sm text-ink-muted">还没有记录</p>}
        {sorted.map((ingredient) => (
          <IngredientListItem
            key={ingredient.id}
            ingredient={ingredient}
            onEdit={() => {
              setEditingIngredient(ingredient)
              setSheetOpen(true)
            }}
            onDelete={() => void mutate((d) => deleteIngredient(d, ingredient.id))}
            onAdjustQuantity={(delta) => void mutate((d) => adjustIngredientQuantity(d, ingredient.id, delta))}
          />
        ))}
      </div>

      <IngredientFormSheet
        open={sheetOpen}
        editingIngredient={editingIngredient}
        onClose={() => {
          setSheetOpen(false)
          setEditingIngredient(null)
        }}
      />
    </div>
  )
}
