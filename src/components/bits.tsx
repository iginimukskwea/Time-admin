import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { AlertTriangle, Check } from 'lucide-react'
import type { PriorityLevel } from '../types'

export function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ')
}

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  children: ReactNode
}

export function Chip({ active = false, children, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        'inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full border px-3 text-[12px] font-medium transition active:scale-[0.97]',
        active
          ? 'border-ink bg-ink text-surface'
          : 'border-line bg-surface text-ink-soft hover:border-[#c9d2c5]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  high: 'border-[#f0c6c0] bg-[#fbe7e4] text-[#a53227]',
  medium: 'border-[#eedbb0] bg-[#fbf1d9] text-[#805707]',
  low: 'border-[#d7e0d2] bg-[#eaf0e7] text-[#486050]',
}

const PRIORITY_DOT: Record<PriorityLevel, string> = {
  high: '#d9483b',
  medium: '#d9a129',
  low: '#6f8a72',
}

const PRIORITY_LABEL: Record<PriorityLevel, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

export function PriorityBadge({ level, label = true }: { level: PriorityLevel; label?: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex h-[19px] items-center gap-1 rounded-full border px-1.5 text-[10px] font-semibold leading-none',
        PRIORITY_STYLES[level],
      )}
    >
      <span
        className="h-[5px] w-[5px] rounded-full"
        style={{ backgroundColor: PRIORITY_DOT[level] }}
      />
      {label ? `優先度 ${PRIORITY_LABEL[level]}` : PRIORITY_LABEL[level]}
    </span>
  )
}

export function DelayBadge({ days }: { days: number }) {
  if (days <= 0) return null
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold leading-none text-[#c0362c]">
      <AlertTriangle size={10} strokeWidth={2.5} />
      {days}日遅れ
    </span>
  )
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative h-6 w-11 shrink-0 rounded-full transition-colors',
        checked ? 'bg-ink' : 'bg-[#c9d2c5]',
      )}
    >
      <span
        className={cx(
          'absolute left-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform',
          checked && 'translate-x-5',
        )}
      >
        {checked && <Check size={11} strokeWidth={3} className="text-ink" />}
      </span>
    </button>
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-[12px] font-medium text-ink-soft">{label}</span>
        {hint && <span className="font-mono text-[10px] text-muted">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

export const inputClass =
  'h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-[16px] text-ink outline-none transition placeholder:text-muted/55 focus:border-ink focus:ring-2 focus:ring-ink/10'

export const timeInputClass =
  'h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 font-mono text-[15px] tabular-nums text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10'
