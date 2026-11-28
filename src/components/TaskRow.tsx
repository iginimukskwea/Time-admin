import { Check, ChevronRight } from 'lucide-react'
import { formatDueLabel, formatDuration } from '../lib/date'
import { getPriority } from '../lib/priority'
import type { Task } from '../types'
import { DelayBadge, PriorityBadge, cx } from './bits'

interface TaskRowProps {
  task: Task
  today: string
  onToggle: (id: string) => void
  onEdit: (task: Task) => void
  showDue?: boolean
}

export function TaskRow({ task, today, onToggle, onEdit, showDue = false }: TaskRowProps) {
  const priority = getPriority(task, today)

  return (
    <div className="flex items-start gap-1 py-1">
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={task.done ? `${task.title}を未完了に戻す` : `${task.title}を完了にする`}
        className="flex h-11 w-11 shrink-0 items-center justify-center"
      >
        <span
          className={cx(
            'flex h-6 w-6 items-center justify-center rounded-[7px] border-2 transition',
            task.done ? 'border-ink bg-ink text-surface' : 'border-[#c9d2c5] bg-surface',
          )}
        >
          {task.done && <Check size={15} strokeWidth={3} className="animate-pop-in" />}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onEdit(task)}
        className="min-w-0 flex-1 py-2.5 text-left"
      >
        <div className="flex items-start gap-2">
          <p
            className={cx(
              'min-w-0 flex-1 text-[14.5px] font-medium leading-snug',
              task.done ? 'text-muted line-through' : 'text-ink',
            )}
          >
            {task.title}
          </p>
          {showDue && !task.done && (
            <span className="mt-0.5 shrink-0 rounded-full bg-paper px-2 py-0.5 font-mono text-[9px] leading-none text-muted">
              {formatDueLabel(task.dueDate, today)}
            </span>
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          {!task.done ? (
            <>
              <PriorityBadge level={priority.level} />
              <DelayBadge days={priority.delay} />
              <span className="font-mono text-[10px] text-muted">
                {formatDuration(task.durationMin)}
              </span>
              {task.start && task.end && (
                <span className="font-mono text-[10px] text-muted/70">
                  {task.start}–{task.end}
                </span>
              )}
              {!task.start && <span className="text-[10px] text-muted/60">時間未定</span>}
            </>
          ) : (
            <span className="text-[10px] text-muted">
              完了 · {formatDuration(task.durationMin)}
            </span>
          )}
        </div>
      </button>

      <ChevronRight size={16} className="mt-4 shrink-0 text-line" />
    </div>
  )
}
