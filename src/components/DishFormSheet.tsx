import { useEffect, useState } from 'react'
import { addDish, addDishCategory, removeDishCategory, updateDish } from '../lib/dataOps'
import { useDataStore } from '../store/DataStore'
import type { Dish } from '../types/appData'
import { CategoryChips } from './CategoryChips'
import { Sheet } from './Sheet'

interface Props {
  open: boolean
  onClose: () => void
  editingDish?: Dish | null
}

export function DishFormSheet({ open, onClose, editingDish }: Props) {
  const { data, mutate } = useDataStore()
  const [name, setName] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [note, setNote] = useState('')

  useEffect(() => {
    if (open) {
      setName(editingDish?.name ?? '')
      setCategories(editingDish?.categories ?? [])
      setNote(editingDish?.note ?? '')
    }
  }, [open, editingDish])

  if (!data) return null

  function handleSubmit() {
    if (!name.trim()) return
    const payload = { name: name.trim(), categories, note: note.trim() || undefined }
    if (editingDish) {
      void mutate((d) => updateDish(d, editingDish.id, payload))
    } else {
      void mutate((d) => addDish(d, payload))
    }
    onClose()
  }

  return (
    <Sheet open={open} title={editingDish ? '编辑菜品' : '新增菜品'} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="菜名"
          className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <CategoryChips
          categories={data.dishCategories}
          selected={categories}
          mode="multi"
          onChange={setCategories}
          onAdd={(n) => void mutate((d) => addDishCategory(d, n))}
          onRemove={(n) => void mutate((d) => removeDishCategory(d, n))}
        />
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="备注（可选）"
          rows={2}
          className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      <div className="mt-5 flex gap-3">
        <button onClick={onClose} className="flex-1 rounded-xl bg-canvas py-2 text-sm font-medium text-ink-muted">
          取消
        </button>
        <button onClick={handleSubmit} className="flex-1 rounded-xl bg-accent py-2 text-sm font-medium text-white">
          保存
        </button>
      </div>
    </Sheet>
  )
}
