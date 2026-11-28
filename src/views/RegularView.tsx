import { ChevronRight, Info, Plus } from 'lucide-react'
import { WEEKDAY_FULL, WEEKDAY_LABELS, WEEK_ORDER, formatDuration, minutesOf, weekdayOf } from '../lib/date'
import type { RegularEvent, Weekday } from '../types'
import { cx } from '../components/bits'

interface RegularViewProps {
  regulars: RegularEvent[]
  today: string
  weekday: Weekday
  onSelectWeekday: (weekday: Weekday) => void
  onEditRegular: (regular: RegularEvent) => void
  onAddRegular: () => void
}

export function RegularView({
  regulars,
  today,
  weekday,
  onSelectWeekday,
  onEditRegular,
  onAddRegular,
}: RegularViewProps) {
  const todayWeekday = weekdayOf(today)
  const events = regulars
    .filter((regular) => regular.weekdays.includes(weekday))
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start))

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-[25px] font-semibold leading-none tracking-tight text-ink">
          レギュラー予定
        </h1>
        <p className="mt-1.5 text-[11px] text-muted">
          毎週くり返す固定の予定。曜日ごとに組み立てます。
        </p>
      </div>

      <div className="flex gap-1">
        {WEEK_ORDER.map((day) => {
          const active = weekday === day
          const isToday = todayWeekday === day
          const count = regulars.filter((regular) => regular.weekdays.includes(day)).length
          return (
            <button
              key={day}
              type="button"
              aria-pressed={active}
              aria-label={`${WEEKDAY_FULL[day]}${count > 0 ? ` ${count}件` : ''}`}
              onClick={() => onSelectWeekday(day)}
              className={cx(
                'relative flex h-11 flex-1 flex-col items-center justify-center rounded-xl text-[13px] font-medium transition active:scale-[0.97]',
                active
                  ? 'bg-ink text-surface shadow-[0_8px_18px_-12px_rgba(23,33,29,0.9)]'
                  : 'border border-line bg-surface text-ink-soft',
              )}
            >
              {WEEKDAY_LABELS[day]}
              {count > 0 && (
                <span
                  className={cx(
                    'absolute bottom-[5px] h-[3px] w-[3px] rounded-full',
                    active ? 'bg-surface/50' : 'bg-[#b8c2b3]',
                  )}
                />
              )}
              {isToday && (
                <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-signal" />
              )}
            </button>
          )
        })}
      </div>

      <div className="mb-1 mt-5 flex items-center justify-between border-b border-line pb-2">
        <p className="text-[12px] font-medium text-ink">
          毎週{WEEKDAY_FULL[weekday]}
          {weekday === todayWeekday && (
            <span className="ml-1.5 rounded-full bg-[#fbe7e4] px-1.5 py-0.5 text-[9px] font-semibold text-[#c0362c]">
              今日
            </span>
          )}
        </p>
        <span className="font-mono text-[10px] text-muted">{events.length}件</span>
      </div>

      {events.length === 0 ? (
        <div className="border-b border-line py-10 text-center">
          <p className="text-[13px] font-medium text-ink">この曜日の予定はまだありません</p>
          <p className="mt-1 text-[11px] text-muted">学校やアルバイトなど、固定の予定を登録しましょう。</p>
        </div>
      ) : (
        <div className="divide-y divide-line border-b border-line">
          {events.map((regular) => {
            const overnight = minutesOf(regular.end) <= minutesOf(regular.start)
            const duration =
              minutesOf(regular.end) - minutesOf(regular.start) + (overnight ? 1440 : 0)
            return (
              <button
                key={regular.id}
                type="button"
                onClick={() => onEditRegular(regular)}
                className="flex w-full items-center gap-3 py-3.5 text-left transition active:bg-paper/70"
              >
                <span
                  className="h-10 w-[5px] shrink-0 rounded-full"
                  style={{ backgroundColor: regular.color }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-medium text-ink">{regular.title}</p>
                  <p className="mt-1 font-mono text-[10px] text-muted">
                    {regular.start}–{regular.end}
                    {overnight && (
                      <span className="ml-1.5 rounded-sm bg-paper px-1 py-0.5 font-sans text-[8px] text-muted">
                        翌日
                      </span>
                    )}
                    <span className="mx-1.5 font-sans text-line">/</span>
                    {formatDuration(duration, 'long')}
                  </p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-line" />
              </button>
            )
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onAddRegular}
        className="mt-4 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#c9d2c5] bg-transparent text-[12px] font-medium text-ink-soft transition active:scale-[0.99] active:bg-paper"
      >
        <Plus size={15} />
        レギュラー予定を追加
      </button>

      <div className="mt-5 flex gap-2 rounded-xl bg-[#e9eee4] p-3 text-[10.5px] leading-5 text-[#5a6a60]">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>
          「今日」画面で予定をタップすると、その日だけのスキップや時間変更ができます。元の設定は変わりません。
        </p>
      </div>
    </div>
  )
}
