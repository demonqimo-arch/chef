import { Carrot, History, Home, UtensilsCrossed, CalendarDays } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/', label: '首页', icon: Home },
  { to: '/plan', label: '排餐', icon: CalendarDays },
  { to: '/dishes', label: '菜谱', icon: UtensilsCrossed },
  { to: '/ingredients', label: '食材', icon: Carrot },
  { to: '/history', label: '历史', icon: History },
]

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-around px-1 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-w-13 flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? 'bg-accent-soft text-accent' : 'text-ink-muted'
              }`
            }
          >
            <Icon size={19} strokeWidth={2.2} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
