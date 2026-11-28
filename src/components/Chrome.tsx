import { Clock, ListChecks, Plus, Repeat2 } from 'lucide-react'
import { useNow } from '../hooks/useNow'
import { formatDateShort, pad2, WEEKDAY_LABELS, weekdayOf } from '../lib/date'
import type { Tab } from '../types'
import { cx } from './bits'

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="16" cy="16" r="15" fill="#121a18" />
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="#3a4a43" strokeWidth="1" />
      <path d="M16 5.5 A10.5 10.5 0 0 1 25.1 10.75 L22.9 12 A8 8 0 0 0 16 8 Z" fill="#e0a93f" />
      <path d="M16 16V9" stroke="#f5f7f2" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 16l4.4 2.5" stroke="#f5f7f2" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="16" r="1.4" fill="#ef4444" />
      <circle cx="16" cy="5.5" r="1.4" fill="#ef4444" />
    </svg>
  )
}

export function AppHeader({ today }: { today: string }) {
  const now = useNow(1000)

  return (
    <header className="mx-auto flex max-w-[520px] items-center justify-between px-4 pb-3 pt-[calc(14px+env(safe-area-inset-top))]">
      <div className="flex items-center gap-2.5">
        <LogoMark />
        <div>
          <p className="text-[14px] font-semibold leading-none tracking-tight text-ink">Time-admin</p>
          <p className="mt-1 text-[9px] leading-none text-muted">24時間を、ひと目で。</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-mono text-[9px] leading-none text-muted">
          {formatDateShort(today)} {WEEKDAY_LABELS[weekdayOf(today)]}
        </p>
        <p className="mt-1 font-mono text-[13px] font-medium leading-none tabular-nums text-ink">
          {pad2(now.getHours())}:{pad2(now.getMinutes())}
          <span className="text-muted/60">:{pad2(now.getSeconds())}</span>
        </p>
      </div>
    </header>
  )
}

const NAV_ITEMS: Array<{ id: Tab; label: string; aria: string; icon: typeof Clock }> = [
  { id: 'today', label: '今日', aria: '今日の円グラフ', icon: Clock },
  { id: 'tasks', label: 'タスク', aria: 'タスク一覧', icon: ListChecks },
  { id: 'regular', label: 'レギュラー', aria: 'レギュラー予定', icon: Repeat2 },
]

export function BottomNav({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav
      aria-label="メインナビゲーション"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-[60px] max-w-[520px] items-center justify-around px-3">
        {NAV_ITEMS.map((item) => {
          const active = tab === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.aria}
              aria-current={active ? 'page' : undefined}
              onClick={() => onChange(item.id)}
              className="flex h-full flex-1 items-center justify-center"
            >
              <span
                className={cx(
                  'flex items-center gap-1.5 rounded-full px-3.5 py-2 transition',
                  active ? 'bg-ink text-surface' : 'text-muted',
                )}
              >
                <Icon size={16} strokeWidth={active ? 2.3 : 1.9} />
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export function AddFab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-30">
      <div className="mx-auto flex max-w-[520px] justify-end px-4">
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-ink text-surface shadow-[0_16px_30px_-12px_rgba(23,33,29,0.75)] transition active:scale-95"
        >
          <Plus size={24} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  )
}
