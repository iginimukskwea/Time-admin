import { useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Trash2 } from 'lucide-react'
import { Sheet } from '../components/Sheet'
import { Field, cx, inputClass, timeInputClass } from '../components/bits'
import {
  WEEKDAY_LABELS,
  WEEK_ORDER,
  formatDuration,
  minutesOf,
} from '../lib/date'
import { EVENT_COLORS } from '../lib/regulars'
import { uid } from '../lib/storage'
import type { RegularEvent, Weekday } from '../types'

const COLOR_NAMES = ['ブルー', 'ティール', 'アンバー', 'コーラル', 'スカイ', 'モス']

interface RegularSheetProps {
  regular?: RegularEvent
  defaultWeekday: Weekday
  onClose: () => void
  onSave: (regular: RegularEvent) => void
  onDelete: (id: string) => void
}

export function RegularSheet({
  regular,
  defaultWeekday,
  onClose,
  onSave,
  onDelete,
}: RegularSheetProps) {
  const [title, setTitle] = useState(regular?.title ?? '')
  const [weekdays, setWeekdays] = useState<Weekday[]>(regular?.weekdays ?? [defaultWeekday])
  const [start, setStart] = useState(regular?.start ?? '09:00')
  const [end, setEnd] = useState(regular?.end ?? '10:00')
  const [color, setColor] = useState(regular?.color ?? EVENT_COLORS[0])
  const [titleError, setTitleError] = useState(false)
  const [weekdayError, setWeekdayError] = useState(false)
  const [timeError, setTimeError] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  const overnight = minutesOf(end) <= minutesOf(start)
  const duration = minutesOf(end) - minutesOf(start) + (overnight ? 1440 : 0)

  const toggleWeekday = (day: Weekday) => {
    setWeekdays((current) =>
      current.includes(day) ? current.filter((value) => value !== day) : [...current, day],
    )
    setWeekdayError(false)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    let invalid = false
    if (!title.trim()) {
      setTitleError(true)
      titleRef.current?.focus()
      titleRef.current?.scrollIntoView({ block: 'center' })
      invalid = true
    }
    if (weekdays.length === 0) {
      setWeekdayError(true)
      invalid = true
    }
    if (start === end) {
      setTimeError(true)
      invalid = true
    }
    if (invalid) return

    onSave({
      id: regular?.id ?? uid(),
      title: title.trim(),
      weekdays: [...weekdays].sort(
        (a, b) => WEEK_ORDER.indexOf(a) - WEEK_ORDER.indexOf(b),
      ),
      start,
      end,
      color,
    })
    onClose()
  }

  const weekdayText = WEEK_ORDER.filter((day) => weekdays.includes(day))
    .map((day) => WEEKDAY_LABELS[day])
    .join('・')

  return (
    <Sheet
      title={regular ? 'レギュラー予定を編集' : 'レギュラー予定を追加'}
      subtitle="毎週くり返す固定の予定を登録します。"
      onClose={onClose}
      footer={
        <button
          type="submit"
          form="regular-form"
          className="h-[52px] w-full rounded-2xl bg-ink text-[15px] font-semibold text-surface shadow-[0_14px_30px_-16px_rgba(23,33,29,0.85)] transition active:scale-[0.99]"
        >
          {regular ? '変更を保存' : 'レギュラー予定を追加'}
        </button>
      }
    >
      <form id="regular-form" onSubmit={handleSubmit} className="space-y-5">
        <Field label="予定名">
          <input
            ref={titleRef}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (titleError) setTitleError(false)
            }}
            placeholder="例：学校、アルバイト、睡眠"
            autoFocus
            className={cx(inputClass, titleError && 'border-[#d9483b] focus:border-[#d9483b]')}
          />
          {titleError && (
            <p className="mt-1.5 text-[11px] text-[#b23b30]">予定名を入力してください。</p>
          )}
        </Field>

        <Field label="曜日">
          <div className="grid grid-cols-7 gap-1">
            {WEEK_ORDER.map((day) => {
              const active = weekdays.includes(day)
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleWeekday(day)}
                  aria-pressed={active}
                  className={cx(
                    'flex h-11 items-center justify-center rounded-xl border text-[13px] font-medium transition active:scale-95',
                    active
                      ? 'border-ink bg-ink text-surface'
                      : 'border-line bg-surface text-ink-soft',
                  )}
                >
                  {WEEKDAY_LABELS[day]}
                </button>
              )
            })}
          </div>
          {weekdayError ? (
            <p className="mt-1.5 text-[11px] text-[#b23b30]">曜日を1つ以上選んでください。</p>
          ) : (
            <p className="mt-1.5 text-[10.5px] text-muted">毎週 {weekdayText || '—'}</p>
          )}
        </Field>

        <Field label="時間帯">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <input
              type="time"
              value={start}
              onChange={(event) => {
                setStart(event.target.value)
                setTimeError(false)
              }}
              className={timeInputClass}
              aria-label="開始時刻"
            />
            <ArrowRight size={14} className="text-muted" />
            <input
              type="time"
              value={end}
              onChange={(event) => {
                setEnd(event.target.value)
                setTimeError(false)
              }}
              className={timeInputClass}
              aria-label="終了時刻"
            />
          </div>
          {timeError ? (
            <p className="mt-1.5 text-[11px] text-[#b23b30]">開始と終了を別の時刻にしてください。</p>
          ) : (
            <p className="mt-1.5 text-[10.5px] text-muted">
              {overnight ? '翌日' : ''}
              {formatDuration(duration, 'long')}の予定
              {overnight && `（${end}まで）`}
            </p>
          )}
        </Field>

        <Field label="色">
          <div className="flex items-center gap-2.5">
            {EVENT_COLORS.map((value, index) => {
              const active = color === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setColor(value)}
                  aria-label={COLOR_NAMES[index]}
                  aria-pressed={active}
                  className={cx(
                    'flex h-9 w-9 items-center justify-center rounded-full transition active:scale-90',
                    active && 'ring-2 ring-ink ring-offset-2 ring-offset-surface',
                  )}
                  style={{ backgroundColor: value }}
                >
                  {active && <Check size={15} strokeWidth={3} className="text-white" />}
                </button>
              )
            })}
          </div>
        </Field>

        <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3.5">
          <span
            className="h-9 w-[5px] shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink">{title || '予定名'}</p>
            <p className="mt-0.5 font-mono text-[10px] text-muted">
              {start}–{end}
              <span className="mx-1.5 font-sans text-line">/</span>
              毎週 {weekdayText || '—'}
            </p>
          </div>
        </div>

        {regular &&
          (confirmDelete ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onDelete(regular.id)
                  onClose()
                }}
                className="h-11 rounded-xl bg-[#b23b30] text-[12px] font-semibold text-white transition active:scale-[0.98]"
              >
                本当に削除
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-11 rounded-xl border border-line text-[12px] font-medium text-ink-soft"
              >
                やめる
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex h-11 w-full items-center justify-center gap-1.5 text-[12px] text-[#a53227]"
            >
              <Trash2 size={14} />
              この予定を削除
            </button>
          ))}
      </form>
    </Sheet>
  )
}
