import { Check, MoreHorizontal, Plus, RotateCcw } from 'lucide-react'
import { useNow } from '../hooks/useNow'
import {
  formatDateLong,
  formatDuration,
  formatWeekday,
  minutesOf,
  segmentsOf,
  timeContains,
  unionMinutes,
  formatHours,
} from '../lib/date'
import { getPriority } from '../lib/priority'
import type { ResolvedRegular, Task } from '../types'
import { DelayBadge, PriorityBadge, cx } from '../components/bits'
import { DayDial } from '../components/DayDial'

interface TodayViewProps {
  today: string
  regulars: ResolvedRegular[]
  tasks: Task[]
  onToggleTask: (id: string) => void
  onEditTask: (task: Task) => void
  onOpenRegularActions: (regular: ResolvedRegular) => void
  onRestoreRegular: (regularId: string) => void
  onAddTask: () => void
}

type TimelineItem =
  | { kind: 'regular'; regular: ResolvedRegular; start: number }
  | { kind: 'task'; task: Task; start: number }

function Stat({
  value,
  label,
  dot,
}: {
  value: number
  label: string
  dot: string
}) {
  return (
    <div className="px-2 text-center first:pl-0 last:pr-0">
      <p className="font-mono text-[18px] font-medium leading-none tabular-nums text-ink">
        {formatHours(value)}
        <span className="ml-0.5 text-[10px] font-normal text-muted">h</span>
      </p>
      <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-muted">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} />
        {label}
      </p>
    </div>
  )
}

export function TodayView({
  today,
  regulars,
  tasks,
  onToggleTask,
  onEditTask,
  onOpenRegularActions,
  onRestoreRegular,
  onAddTask,
}: TodayViewProps) {
  const now = useNow(60_000)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  const activeRegulars = regulars.filter((regular) => !regular.skipped)
  const skippedRegulars = regulars.filter((regular) => regular.skipped)
  const relevantTasks = tasks.filter((task) => task.dueDate <= today)
  const openTasks = relevantTasks.filter((task) => !task.done)

  const regularMinutes = unionMinutes(
    activeRegulars.flatMap((regular) => segmentsOf(regular.start, regular.end)),
  )
  const taskMinutes = openTasks.reduce((total, task) => total + task.durationMin, 0)
  const busyMinutes = unionMinutes([
    ...activeRegulars.flatMap((regular) => segmentsOf(regular.start, regular.end)),
    ...openTasks.flatMap((task) =>
      task.start && task.end ? segmentsOf(task.start, task.end) : [],
    ),
  ])
  const freeMinutes = Math.max(0, 1440 - busyMinutes)

  const timedItems: TimelineItem[] = [
    ...activeRegulars.map((regular) => ({
      kind: 'regular' as const,
      regular,
      start: minutesOf(regular.start),
    })),
    ...relevantTasks
      .filter((task) => task.start)
      .map((task) => ({ kind: 'task' as const, task, start: minutesOf(task.start as string) })),
  ].sort((a, b) => a.start - b.start)

  const untimedTasks = relevantTasks.filter((task) => !task.start)
  const dialTasks = tasks.filter(
    (task) => task.start && task.end && task.dueDate <= today && (task.dueDate === today || !task.done),
  )

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[25px] font-semibold leading-none tracking-tight text-ink">
            {formatDateLong(today)}
            <span className="ml-2 align-middle text-[13px] font-medium text-muted">
              {formatWeekday(today)}
            </span>
          </h1>
          <p className="mt-1.5 text-[11px] text-muted">予定とタスクを、ひとつの時計で。</p>
        </div>
        <span className="mb-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-medium text-ink-soft">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          今日
        </span>
      </div>

      <section className="relative overflow-hidden rounded-[28px] border border-[#26342f] bg-dial px-3.5 pb-3 pt-4 text-white shadow-[0_22px_50px_-30px_rgba(18,26,24,0.8)]">
        <div className="mb-1 flex items-center justify-between px-1.5">
          <p className="text-[10.5px] font-medium tracking-wide text-white/50">一日のダイヤル</p>
          <p className="font-mono text-[9px] tracking-wider text-white/40">0—24</p>
        </div>
        <DayDial date={today} regulars={regulars} tasks={dialTasks} />
      </section>

      <div className="mt-4 grid grid-cols-3 divide-x divide-line border-y border-line py-3">
        <Stat value={regularMinutes} label="レギュラー" dot="#e0a93f" />
        <Stat value={taskMinutes} label="タスク" dot="#3fb9a1" />
        <Stat value={freeMinutes} label="空き" dot="#b8c2b3" />
      </div>

      <div className="mb-1 mt-6 flex items-center justify-between">
        <h2 className="text-[14px] font-semibold tracking-tight text-ink">今日の流れ</h2>
        <span className="font-mono text-[10px] text-muted">
          {timedItems.length + untimedTasks.length}件
        </span>
      </div>

      {timedItems.length === 0 && untimedTasks.length === 0 && skippedRegulars.length === 0 ? (
        <div className="border-y border-line py-10 text-center">
          <p className="text-[13px] font-medium text-ink">予定はまだありません</p>
          <p className="mt-1 text-[11px] text-muted">タスクを追加して、一日の形をつくりましょう。</p>
          <button
            type="button"
            onClick={onAddTask}
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[12px] font-medium text-surface transition active:scale-95"
          >
            <Plus size={14} />
            タスクを追加
          </button>
        </div>
      ) : (
        <div className="border-t border-line">
          {timedItems.map((item) => {
            if (item.kind === 'regular') {
              const regular = item.regular
              const isNow = timeContains(regular.start, regular.end, nowMinutes)
              return (
                <button
                  key={`regular-${regular.id}`}
                  type="button"
                  onClick={() => onOpenRegularActions(regular)}
                  className="flex w-full gap-3 text-left transition active:bg-paper/70"
                >
                  <div className="w-[52px] shrink-0 pt-3 text-right font-mono text-[10px] leading-[1.5] text-muted">
                    <span className={cx(isNow && 'font-semibold text-signal')}>{regular.start}</span>
                    <br />
                    <span className="text-muted/60">{regular.end}</span>
                  </div>
                  <div className="relative min-w-0 flex-1 border-l border-line pb-4 pl-4">
                    <span
                      className={cx(
                        'absolute -left-[4px] top-[18px] h-2 w-2 rounded-full ring-4 ring-paper',
                        isNow && 'ring-signal/15',
                      )}
                      style={{ backgroundColor: isNow ? '#ef4444' : regular.color }}
                    />
                    <div className="flex items-start justify-between gap-2 pt-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-[14.5px] font-medium leading-tight text-ink">
                            {regular.title}
                          </p>
                          {isNow && (
                            <span className="shrink-0 rounded-full bg-[#fbe7e4] px-1.5 py-0.5 text-[9px] font-semibold leading-none text-[#c0362c]">
                              いま
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[10px] text-muted">
                          {formatDuration(
                            Math.max(
                              0,
                              minutesOf(regular.end) - minutesOf(regular.start) + (minutesOf(regular.end) <= minutesOf(regular.start) ? 1440 : 0),
                            ),
                            'long',
                          )}
                          <span className="mx-1.5 text-line">/</span>
                          {regular.overridden ? '今日だけ時間変更' : 'レギュラー'}
                        </p>
                      </div>
                      <MoreHorizontal size={16} className="mt-0.5 shrink-0 text-line" />
                    </div>
                  </div>
                </button>
              )
            }

            const task = item.task
            const priority = getPriority(task, today)
            const isNow = Boolean(
              task.start && task.end && !task.done && timeContains(task.start, task.end, nowMinutes),
            )
            return (
              <div key={`task-${task.id}`} className="flex gap-3">
                <div className="w-[52px] shrink-0 pt-3 text-right font-mono text-[10px] leading-[1.5] text-muted">
                  <span className={cx(isNow && 'font-semibold text-signal')}>{task.start}</span>
                  <br />
                  <span className="text-muted/60">{task.end}</span>
                </div>
                <div className="relative min-w-0 flex-1 border-l border-line pb-4 pl-4">
                  <span
                    className={cx(
                      'absolute -left-[4px] top-[18px] h-2 w-2 rounded-full ring-4 ring-paper',
                      isNow && 'ring-signal/15',
                    )}
                    style={{ backgroundColor: isNow ? '#ef4444' : task.done ? '#b8c2b3' : '#3fb9a1' }}
                  />
                  <div className="flex items-start gap-1 pt-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={task.done ? `${task.title}を未完了に戻す` : `${task.title}を完了にする`}
                      className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center"
                    >
                      <span
                        className={cx(
                          'flex h-[22px] w-[22px] items-center justify-center rounded-[6px] border-2 transition',
                          task.done
                            ? 'border-ink bg-ink text-surface'
                            : 'border-[#c9d2c5] bg-surface',
                        )}
                      >
                        {task.done && <Check size={14} strokeWidth={3} />}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="min-w-0 flex-1 py-2 pr-1 text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <p
                          className={cx(
                            'truncate text-[14.5px] font-medium leading-tight',
                            task.done ? 'text-muted line-through' : 'text-ink',
                          )}
                        >
                          {task.title}
                        </p>
                        {isNow && (
                          <span className="shrink-0 rounded-full bg-[#fbe7e4] px-1.5 py-0.5 text-[9px] font-semibold leading-none text-[#c0362c]">
                            いま
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {!task.done ? (
                          <>
                            <PriorityBadge level={priority.level} label={false} />
                            <DelayBadge days={priority.delay} />
                            <span className="font-mono text-[10px] text-muted">
                              {formatDuration(task.durationMin)}
                            </span>
                          </>
                        ) : (
                          <span className="text-[10px] text-muted">完了</span>
                        )}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}

          {untimedTasks.map((task) => {
            const priority = getPriority(task, today)
            return (
              <div key={`untimed-${task.id}`} className="flex gap-3">
                <div className="w-[52px] shrink-0 pt-3 text-right font-mono text-[10px] text-muted/50">
                  —
                </div>
                <div className="relative min-w-0 flex-1 border-l border-line pb-3 pl-4">
                  <span className="absolute -left-[4px] top-[18px] h-2 w-2 rounded-full bg-[#b8c2b3] ring-4 ring-paper" />
                  <div className="flex items-start gap-1 pt-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={task.done ? `${task.title}を未完了に戻す` : `${task.title}を完了にする`}
                      className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center"
                    >
                      <span
                        className={cx(
                          'flex h-[22px] w-[22px] items-center justify-center rounded-[6px] border-2 transition',
                          task.done
                            ? 'border-ink bg-ink text-surface'
                            : 'border-[#c9d2c5] bg-surface',
                        )}
                      >
                        {task.done && <Check size={14} strokeWidth={3} />}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="min-w-0 flex-1 py-2 pr-1 text-left"
                    >
                      <p
                        className={cx(
                          'truncate text-[14.5px] font-medium leading-tight',
                          task.done ? 'text-muted line-through' : 'text-ink',
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {!task.done ? (
                          <>
                            <PriorityBadge level={priority.level} label={false} />
                            <DelayBadge days={priority.delay} />
                            <span className="font-mono text-[10px] text-muted">
                              {formatDuration(task.durationMin)}
                            </span>
                            <span className="text-[10px] text-muted/70">時間未定</span>
                          </>
                        ) : (
                          <span className="text-[10px] text-muted">完了</span>
                        )}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {skippedRegulars.length > 0 && (
        <div className="mt-5">
          <p className="mb-1 text-[10px] font-medium text-muted">今日だけスキップ</p>
          <div className="border-t border-line">
            {skippedRegulars.map((regular) => (
              <div key={regular.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-2 text-muted">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c9d2c5]" />
                  <span className="truncate text-[13px] line-through decoration-1">{regular.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onRestoreRegular(regular.id)}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-line bg-surface px-3 text-[11px] font-medium text-ink-soft transition active:scale-95"
                >
                  <RotateCcw size={12} />
                  戻す
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
