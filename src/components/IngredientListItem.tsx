import { Minus, Plus, Trash2 } from 'lucide-react'
import { daysUntil, expiryUrgency } from '../lib/dateMath'
import type { Ingredient } from '../types/appData'

interface Props {
  ingredient: Ingredient
  onEdit: () => void
  onDelete: () => void
  onAdjustQuantity: (delta: number) => void
}

const URGENCY_STYLES: Record<string, string> = {
  expired: 'border-danger bg-danger-soft',
  soon: 'border-warn bg-warn-soft',
  ok: 'border-line bg-surface',
  unknown: 'border-line bg-surface',
}

function expiryLabel(endDate: string | undefined): string {
  if (!endDate) return '未设置到期日'
  const d = daysUntil(endDate)
  if (d < 0) return `已过期 ${Math.abs(d)} 天`
  if (d === 0) return '今天到期'
  return `还有 ${d} 天到期`
}

export function IngredientListItem({ ingredient, onEdit, onDelete, onAdjustQuantity }: Props) {
  const urgency = expiryUrgency(ingredient.main.endDate)

  return (
    <div className={`rounded-xl border p-3 ${URGENCY_STYLES[urgency]}`}>
      <div className="flex items-start justify-between gap-2">
        <button type="button" onClick={onEdit} className="flex-1 text-left">
          <div className="flex items-center gap-2">
            <span className="font-medium">{ingredient.name}</span>
            <span className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-muted">{ingredient.category}</span>
            {ingredient.storage && (
              <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted">
                {ingredient.storage}
              </span>
            )}
          </div>
          <div className="mt-1 text-xs text-ink-muted">{expiryLabel(ingredient.main.endDate)}</div>
          {ingredient.extras.map(
            (extra) =>
              extra.endDate && (
                <div key={extra.id} className="text-xs text-ink-muted">
                  {extra.label}：{expiryLabel(extra.endDate)}
                </div>
              ),
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            if (confirm(`确定一键删除「${ingredient.name}」这条记录吗？`)) onDelete()
          }}
          className="shrink-0 text-ink-muted"
          aria-label="删除"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onAdjustQuantity(-1)}
          className="rounded-full bg-canvas p-1"
          aria-label="减少数量"
        >
          <Minus size={14} />
        </button>
        <span className="min-w-14 text-center text-sm">
          {ingredient.quantity} {ingredient.unit}
        </span>
        <button
          type="button"
          onClick={() => onAdjustQuantity(1)}
          className="rounded-full bg-canvas p-1"
          aria-label="增加数量"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  )
}
