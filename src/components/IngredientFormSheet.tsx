import { Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { addIngredient, addIngredientCategory, removeIngredientCategory, updateIngredient } from '../lib/dataOps'
import { useDataStore } from '../store/DataStore'
import { STORAGE_LOCATIONS, type DateTriple, type ExtraDateInfo, type Ingredient, type StorageLocation } from '../types/appData'
import { CategoryChips } from './CategoryChips'
import { DateTripleFields } from './DateTripleFields'
import { Sheet } from './Sheet'

interface Props {
  open: boolean
  onClose: () => void
  editingIngredient?: Ingredient | null
}

export function IngredientFormSheet({ open, onClose, editingIngredient }: Props) {
  const { data, mutate } = useDataStore()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<string[]>([])
  const [storage, setStorage] = useState<string[]>([])
  const [quantity, setQuantity] = useState('1')
  const [unit, setUnit] = useState('')
  const [main, setMain] = useState<DateTriple>({})
  const [extras, setExtras] = useState<ExtraDateInfo[]>([])

  useEffect(() => {
    if (open) {
      setName(editingIngredient?.name ?? '')
      setCategory(editingIngredient ? [editingIngredient.category] : [])
      setStorage(editingIngredient?.storage ? [editingIngredient.storage] : [])
      setQuantity(editingIngredient ? String(editingIngredient.quantity) : '1')
      setUnit(editingIngredient?.unit ?? '')
      setMain(editingIngredient?.main ?? {})
      setExtras(editingIngredient?.extras ?? [])
    }
  }, [open, editingIngredient])

  if (!data) return null

  function addExtra() {
    setExtras((prev) => [...prev, { id: crypto.randomUUID(), label: '可生食', startDate: main.startDate }])
  }

  function updateExtra(id: string, patch: Partial<ExtraDateInfo>) {
    setExtras((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }

  function removeExtra(id: string) {
    setExtras((prev) => prev.filter((e) => e.id !== id))
  }

  function handleSubmit() {
    if (!name.trim() || category.length === 0) return
    const payload = {
      name: name.trim(),
      category: category[0],
      storage: storage[0] as StorageLocation | undefined,
      quantity: Number(quantity) || 0,
      unit: unit.trim(),
      main,
      extras,
    }
    if (editingIngredient) {
      void mutate((d) => updateIngredient(d, editingIngredient.id, payload))
    } else {
      void mutate((d) => addIngredient(d, payload))
    }
    onClose()
  }

  return (
    <Sheet open={open} title={editingIngredient ? '编辑食材' : '新增食材/调味料'} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="名称"
          className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <CategoryChips
          categories={data.ingredientCategories}
          selected={category}
          mode="single"
          onChange={setCategory}
          onAdd={(n) => void mutate((d) => addIngredientCategory(d, n))}
          onRemove={(n) => void mutate((d) => removeIngredientCategory(d, n))}
        />
        <div className="space-y-1">
          <div className="text-xs text-ink-muted">存放位置</div>
          <CategoryChips
            categories={[...STORAGE_LOCATIONS]}
            selected={storage}
            mode="single"
            onChange={setStorage}
            allowManage={false}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="数量"
            className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <input
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="单位（瓶/克/袋...）"
            className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>

        <DateTripleFields value={main} onChange={setMain} />

        <div className="space-y-2">
          {extras.map((extra) => (
            <div key={extra.id} className="space-y-2 rounded-xl border border-line bg-canvas p-3">
              <div className="flex items-center gap-2">
                <input
                  value={extra.label}
                  onChange={(e) => updateExtra(extra.id, { label: e.target.value })}
                  placeholder="额外信息名称（比如 可生食 / 开封后）"
                  className="flex-1 rounded-lg border border-line bg-surface px-2 py-1.5 text-sm outline-none focus:border-accent"
                />
                <button type="button" onClick={() => removeExtra(extra.id)} className="text-ink-muted">
                  <X size={16} />
                </button>
              </div>
              <DateTripleFields
                value={extra}
                onChange={(next) => updateExtra(extra.id, next)}
                startLabel="开始日期"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addExtra}
            className="flex items-center gap-1 rounded-xl border border-dashed border-line px-3 py-1.5 text-sm text-ink-muted"
          >
            <Plus size={14} /> 加一条额外日期信息（可生食 / 开封后等）
          </button>
        </div>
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
