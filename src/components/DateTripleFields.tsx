import { resolveDateTriple } from '../lib/dateMath'
import type { DateTriple } from '../types/appData'

type Field = 'startDate' | 'days' | 'endDate'

interface Props {
  value: DateTriple
  onChange: (next: DateTriple) => void
  startLabel?: string
}

// 生产/开始日期、保质期天数、到期日(Exp Day)：填其中两个，自动算出第三个
export function DateTripleFields({ value, onChange, startLabel = '生产日期' }: Props) {
  function handleChange(field: Field, raw: string) {
    const parsed: string | number | undefined = field === 'days' ? (raw === '' ? undefined : Number(raw)) : raw || undefined
    let next: DateTriple = { ...value, [field]: parsed }

    if (field === 'startDate') {
      if (next.days != null) next = resolveDateTriple({ ...next, endDate: undefined })
      else if (next.endDate) next = resolveDateTriple({ ...next, days: undefined })
    } else if (field === 'days') {
      if (next.startDate) next = resolveDateTriple({ ...next, endDate: undefined })
      else if (next.endDate) next = resolveDateTriple({ ...next, startDate: undefined })
    } else {
      if (next.startDate) next = resolveDateTriple({ ...next, days: undefined })
      else if (next.days != null) next = resolveDateTriple({ ...next, startDate: undefined })
    }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          {startLabel}
          <input
            type="date"
            value={value.startDate ?? ''}
            onChange={(e) => handleChange('startDate', e.target.value)}
            className="rounded-xl border border-line px-2 py-1.5 text-sm outline-none focus:border-accent"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          保质期天数
          <input
            type="number"
            min={0}
            value={value.days ?? ''}
            onChange={(e) => handleChange('days', e.target.value)}
            className="rounded-xl border border-line px-2 py-1.5 text-sm outline-none focus:border-accent"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-xs text-ink-muted">
        到期日 (Exp Day)
        <input
          type="date"
          value={value.endDate ?? ''}
          onChange={(e) => handleChange('endDate', e.target.value)}
          className="rounded-xl border border-line px-2 py-1.5 text-sm outline-none focus:border-accent"
        />
      </label>
      <p className="text-xs text-ink-muted">填其中两项，第三项自动算出来</p>
    </div>
  )
}
