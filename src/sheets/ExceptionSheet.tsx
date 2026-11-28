import { useState, type FormEvent } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { Sheet } from '../components/Sheet'
import { Field, timeInputClass } from '../components/bits'
import { minutesOf } from '../lib/date'
import type { ResolvedRegular } from '../types'

interface ExceptionSheetProps {
  regular: ResolvedRegular
  onClose: () => void
  onSave: (start: string, end: string) => void
  onReset: () => void
}

export function ExceptionSheet({ regular, onClose, onSave, onReset }: ExceptionSheetProps) {
  const [start, setStart] = useState(regular.start)
  const [end, setEnd] = useState(regular.end)
  const [error, setError] = useState(false)

  const overnight = minutesOf(end) < minutesOf(start)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (start === end) {
      setError(true)
      return
    }
    onSave(start, end)
    onClose()
  }

  return (
    <Sheet
      title={`${regular.title}の時間変更`}
      subtitle="この日だけ適用されます。毎週のレギュラー設定は変わりません。"
      onClose={onClose}
      footer={
        <button
          type="submit"
          form="exception-form"
          className="h-[52px] w-full rounded-2xl bg-ink text-[15px] font-semibold text-surface shadow-[0_14px_30px_-16px_rgba(23,33,29,0.85)] transition active:scale-[0.99]"
        >
          今日の時間を保存
        </button>
      }
    >
      <form id="exception-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border border-line bg-paper p-3">
          <p className="text-[10px] text-muted">元の時間</p>
          <p className="mt-1 font-mono text-[12px] text-ink-soft">
            {regular.base.start}–{regular.base.end}
          </p>
        </div>

        <Field label="今日の時間帯">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <input
              type="time"
              value={start}
              onChange={(event) => {
                setStart(event.target.value)
                setError(false)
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
                setError(false)
              }}
              className={timeInputClass}
              aria-label="終了時刻"
            />
          </div>
          {error ? (
            <p className="mt-1.5 text-[11px] text-[#b23b30]">開始と終了を別の時刻にしてください。</p>
          ) : (
            <p className="mt-1.5 text-[10.5px] text-muted">
              {overnight ? `翌日 ${end} に終了します。` : '開始と終了を指定してください。'}
            </p>
          )}
        </Field>

        {regular.overridden && (
          <button
            type="button"
            onClick={() => {
              onReset()
              onClose()
            }}
            className="flex h-11 w-full items-center justify-center gap-1.5 text-[12px] text-muted"
          >
            <RotateCcw size={13} />
            元の時間に戻す
          </button>
        )}
      </form>
    </Sheet>
  )
}
