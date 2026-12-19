import { addDays, format } from 'date-fns'
import { Link } from 'react-router-dom'
import logoUrl from '../assets/logo.png'
import { PageHeader } from '../components/PageHeader'
import { daysUntil, expiryUrgency, todayStr } from '../lib/dateMath'
import { useDataStore } from '../store/DataStore'
import { MEAL_SLOTS, MEAL_SLOT_LABELS } from '../types/appData'

export function HomeView() {
  const { data } = useDataStore()
  if (!data) return null

  const today = todayStr()
  const upcomingDates = Array.from({ length: 5 }, (_, i) => format(addDays(new Date(), i), 'yyyy-MM-dd'))
  const planByDate = new Map(data.mealPlan.map((e) => [e.date, e]))
  const dishById = new Map(data.dishes.map((d) => [d.id, d]))

  const expiringIngredients = data.ingredients
    .filter((i) => i.main.endDate && expiryUrgency(i.main.endDate) !== 'ok')
    .sort((a, b) => daysUntil(a.main.endDate!) - daysUntil(b.main.endDate!))
    .slice(0, 6)

  return (
    <div className="space-y-5 px-4 py-4">
      <PageHeader title="年度最佳厨师" logo={logoUrl} />

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-ink-muted">近期排餐计划</h2>
        <div className="space-y-2">
          {upcomingDates.map((date) => {
            const entry = planByDate.get(date)
            const label = date === today ? '今天' : format(new Date(date), 'MM月dd日')
            return (
              <Link
                key={date}
                to={`/plan?date=${date}`}
                className="block rounded-xl border border-line bg-surface p-3"
              >
                <div className="text-xs text-ink-muted">{label}</div>
                <div className="mt-1 space-y-0.5 text-sm">
                  {(() => {
                    const slots = MEAL_SLOTS.filter((slot) => (entry?.meals[slot]?.length ?? 0) > 0)
                    if (slots.length === 0) return <span className="text-ink-muted">还没安排</span>
                    return slots.map((slot) => (
                      <div key={slot}>
                        <span className="text-ink-muted">{MEAL_SLOT_LABELS[slot]}：</span>
                        {entry!.meals[slot]!.map((id) => dishById.get(id)?.name ?? '未知菜品').join('、')}
                      </div>
                    ))
                  })()}
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-muted">临期 / 过期食材</h2>
          <Link to="/ingredients" className="text-xs text-accent">
            查看全部
          </Link>
        </div>
        {expiringIngredients.length === 0 ? (
          <p className="text-sm text-ink-muted">暂时没有快过期的食材</p>
        ) : (
          <div className="space-y-2">
            {expiringIngredients.map((i) => {
              const d = daysUntil(i.main.endDate!)
              return (
                <div
                  key={i.id}
                  className={`rounded-xl border p-3 text-sm ${
                    d < 0 ? 'border-danger bg-danger-soft' : 'border-warn bg-warn-soft'
                  }`}
                >
                  <span className="font-medium">{i.name}</span>
                  {i.storage && <span className="ml-2 text-xs text-ink-muted">[{i.storage}]</span>}
                  <span className="ml-2 text-xs">
                    {d < 0 ? `已过期 ${Math.abs(d)} 天` : d === 0 ? '今天到期' : `还有 ${d} 天`}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
