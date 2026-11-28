import { useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Clock, Minus, Moon, Plus, Trash2 } from 'lucide-react'
import { Sheet } from '../components/Sheet'
import { Field, PriorityBadge, Switch, cx, inputClass, timeInputClass } from '../components/bits'
import { addDaysKey, addMinutes, formatDuration, roundToQuarter } from '../lib/date'
import { getPriority } from '../lib/priority'
import { uid } from '../lib/storage'
import type { Task } from '../types'

const DURATION_OPTIONS = [30, 60, 90, 120, 180, 240]

interface TaskSheetProps {
  task?: Task
  today: string
  onClose: () => void
  onSave: (task: Task) => void
  onDelete: (id: string) => void
}

export function TaskSheet({ task, today, onClose, onSave, onDelete }: TaskSheetProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? today)
  const [durationMin, setDurationMin] = useState(task?.durationMin ?? 60)
  const [hasTime, setHasTime] = useState(Boolean(task?.start))
  const [start, setStart] = useState(task?.start ?? '')
  const [end, setEnd] = useState(task?.end ?? '')
  const [endManual, setEndManual] = useState(Boolean(task?.end))
  const [notes, setNotes] = useState(task?.notes ?? '')
  const [done, setDone] = useState(task?.done ?? false)
  const [error, setError] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  const priority = getPriority({ dueDate, durationMin }, today)
  const overnight = Boolean(hasTime && start && end && end <= start)

  const updateDuration = (next: number) => {
    const clamped = Math.min(720, Math.max(15, Math.round(next / 15) * 15))
    setDurationMin(clamped)
    if (hasTime && start && !endManual) setEnd(addMinutes(start, clamped))
  }

  const toggleTime = (next: boolean) => {
    setHasTime(next)
    if (next && !start) {
      const nextStart = roundToQuarter(new Date())
      setStart(nextStart)
      setEnd(addMinutes(nextStart, durationMin))
      setEndManual(false)
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      setError(true)
      titleRef.current?.focus()
      titleRef.current?.scrollIntoView({ block: 'center' })
      return
    }

    const finalEnd =
      hasTime && start ? (end && end !== start ? end : addMinutes(start, durationMin)) : undefined

    onSave({
      id: task?.id ?? uid(),
      title: title.trim(),
      dueDate,
      durationMin,
      start: hasTime && start ? start : undefined,
      end: hasTime && start ? finalEnd : undefined,
      notes: notes.trim() || undefined,
      done,
      createdAt: task?.createdAt ?? new Date().toISOString(),
      completedAt: done ? (task?.completedAt ?? new Date().toISOString()) : undefined,
    })
    onClose()
  }

  return (
    <Sheet
      title={task ? 'タスクを編集' : 'タスクを追加'}
      subtitle={task ? undefined : 'やることをひとつ、今日のダイヤルに載せます。'}
      onClose={onClose}
      footer={
        <button
          type="submit"
          form="task-form"
          className="h-[52px] w-full rounded-2xl bg-ink text-[15px] font-semibold text-surface shadow-[0_14px_30px_-16px_rgba(23,33,29,0.85)] transition active:scale-[0.99]"
        >
          {task ? '変更を保存' : 'タスクを追加'}
        </button>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="space-y-5">
        <Field label="タスク名">
          <input
            ref={titleRef}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (error) setError(false)
            }}
            placeholder="例：レポートを書く"
            autoFocus
            className={cx(inputClass, error && 'border-[#d9483b] focus:border-[#d9483b]')}
          />
          {error && <p className="mt-1.5 text-[11px] text-[#b23b30]">タスク名を入力してください。</p>}
        </Field>

        <Field label="予定日">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDueDate(today)}
              aria-pressed={dueDate === today}
              className={cx(
                'h-10 shrink-0 rounded-full border px-3.5 text-[12px] font-medium transition active:scale-95',
                dueDate === today
                  ? 'border-ink bg-ink text-surface'
                  : 'border-line bg-surface text-ink-soft',
              )}
            >
              今日
            </button>
            <button
              type="button"
              onClick={() => setDueDate(addDaysKey(today, 1))}
              aria-pressed={dueDate === addDaysKey(today, 1)}
              className={cx(
                'h-10 shrink-0 rounded-full border px-3.5 text-[12px] font-medium transition active:scale-95',
                dueDate === addDaysKey(today, 1)
                  ? 'border-ink bg-ink text-surface'
                  : 'border-line bg-surface text-ink-soft',
              )}
            >
              明日
            </button>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-full border border-line bg-surface px-3 font-mono text-[12px] tabular-nums text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink/10"
              aria-label="予定日"
            />
          </div>
        </Field>

        <Field label="所要時間" hint={formatDuration(durationMin, 'long')}>
          <div className="grid grid-cols-6 gap-1.5">
            {DURATION_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => updateDuration(option)}
                aria-pressed={durationMin === option}
                className={cx(
                  'flex h-10 items-center justify-center rounded-lg border font-mono text-[11px] transition active:scale-95',
                  durationMin === option
                    ? 'border-ink bg-ink text-surface'
                    : 'border-line bg-surface text-ink-soft',
                )}
              >
                {formatDuration(option)}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between rounded-xl border border-line bg-paper px-1.5 py-1">
            <button
              type="button"
              onClick={() => updateDuration(durationMin - 15)}
              aria-label="15分短くする"
              className="flex h-9 w-10 items-center justify-center rounded-lg text-ink-soft transition active:scale-90 active:bg-surface"
            >
              <Minus size={16} />
            </button>
            <span className="font-mono text-[12px] tabular-nums text-ink">
              {formatDuration(durationMin, 'long')}
            </span>
            <button
              type="button"
              onClick={() => updateDuration(durationMin + 15)}
              aria-label="15分長くする"
              className="flex h-9 w-10 items-center justify-center rounded-lg text-ink-soft transition active:scale-90 active:bg-surface"
            >
              <Plus size={16} />
            </button>
          </div>
        </Field>

        <Field label="時間帯（任意）">
          <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5">
            <span className="flex items-center gap-2 text-[13px] text-ink-soft">
              <Clock size={15} className="text-muted" />
              円グラフに表示する
            </span>
            <Switch checked={hasTime} onChange={toggleTime} label="時間帯を指定する" />
          </div>
          {hasTime && (
            <>
              <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <input
                  type="time"
                  value={start}
                  onChange={(event) => {
                    const value = event.target.value
                    setStart(value)
                    if (value && !endManual) setEnd(addMinutes(value, durationMin))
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
                    setEndManual(true)
                  }}
                  className={timeInputClass}
                  aria-label="終了時刻"
                />
              </div>
              {overnight && (
                <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-muted">
                  <Moon size={11} />
                  翌日 {end} に終了します
                </p>
              )}
            </>
          )}
        </Field>

        <Field label="メモ（任意）">
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            placeholder="補足や参考リンクなど"
            className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-3 text-[16px] text-ink outline-none transition placeholder:text-muted/55 focus:border-ink focus:ring-2 focus:ring-ink/10"
          />
        </Field>

        {task && (
          <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-3">
            <span className="flex items-center gap-2 text-[13px] font-medium text-ink-soft">
              <Check size={16} className="text-muted" />
              完了にする
            </span>
            <Switch checked={done} onChange={setDone} label="完了にする" />
          </div>
        )}

        <div className="rounded-2xl border border-line bg-paper p-3.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-muted">遅延日数と所要時間から自動算出</span>
            <PriorityBadge level={priority.level} />
          </div>
          <p className="mt-1.5 text-[10.5px] text-muted">
            {priority.reason}
            {priority.delay > 0 && '。日数が経つほど優先度が上がります。'}
          </p>
        </div>

        {task &&
          (confirmDelete ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onDelete(task.id)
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
              このタスクを削除
            </button>
          ))}
      </form>
    </Sheet>
  )
}
