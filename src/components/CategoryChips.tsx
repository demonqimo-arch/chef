import { Plus, X } from 'lucide-react'
import { useState } from 'react'

interface CategoryChipsProps {
  categories: string[]
  selected: string[]
  mode: 'single' | 'multi'
  onChange: (next: string[]) => void
  onAdd?: (name: string) => void
  onRemove?: (name: string) => void
  allowManage?: boolean
}

// 菜品分类、食材分类都用这个组件：可选择 + 可在界面里自由增删分类，不写死在代码里
// allowManage=false 时只做筛选用（比如排餐选菜弹窗里），不显示"管理分类"的增删入口
export function CategoryChips({
  categories,
  selected,
  mode,
  onChange,
  onAdd,
  onRemove,
  allowManage = true,
}: CategoryChipsProps) {
  const [managing, setManaging] = useState(false)
  const [newName, setNewName] = useState('')

  function toggle(name: string) {
    if (mode === 'single') {
      onChange(selected[0] === name ? [] : [name])
    } else {
      onChange(selected.includes(name) ? selected.filter((c) => c !== name) : [...selected, name])
    }
  }

  function submitAdd() {
    const trimmed = newName.trim()
    if (trimmed) {
      onAdd?.(trimmed)
      setNewName('')
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => toggle(c)}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              selected.includes(c) ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-ink-muted'
            }`}
          >
            {c}
          </button>
        ))}
        {allowManage && (
          <button
            type="button"
            onClick={() => setManaging((m) => !m)}
            className="rounded-full border border-dashed border-line px-3 py-1 text-sm text-ink-muted"
          >
            管理分类
          </button>
        )}
      </div>

      {allowManage && managing && (
        <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c} className="flex items-center gap-1 rounded-full bg-canvas px-2 py-1 text-sm">
                  {c}
                  <button type="button" onClick={() => onRemove?.(c)} className="text-ink-muted">
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  submitAdd()
                }
              }}
              placeholder="新分类名称"
              className="flex-1 rounded-lg border border-line px-2 py-1 text-sm"
            />
            <button
              type="button"
              onClick={submitAdd}
              className="flex items-center gap-1 rounded-lg bg-accent px-3 py-1 text-sm text-white"
            >
              <Plus size={14} /> 添加
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
