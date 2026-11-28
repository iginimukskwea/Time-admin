import { ArrowDownWideNarrow, Check, ChevronDown, Plus } from 'lucide-react'
import { formatDuration, formatHours } from '../lib/date'
import { getPriority, sortTasks } from '../lib/priority'
import type { SortKey, Task } from '../types'
import { Chip } from '../components/bits'
import { TaskRow } from '../components/TaskRow'

interface TasksViewProps {
  tasks: Task[]
  today: string
  sort: SortKey
  onChangeSort: (sort: SortKey) => void
  onToggleTask: (id: string) => void
  onEditTask: (task: Task) => void
  onAddTask: () => void
}

const SORT_OPTIONS: Array<{ key: SortKey; label: string }> = [
  { key: 'priority', label: '優先度' },
  { key: 'delay', label: '遅延日数' },
  { key: 'duration', label: '所要時間' },
]

export function TasksView({
  tasks,
  today,
  sort,
  onChangeSort,
  onToggleTask,
  onEditTask,
  onAddTask,
}: TasksViewProps) {
  const openTasks = tasks.filter((task) => !task.done && task.dueDate <= today)
  const futureTasks = tasks.filter((task) => !task.done && task.dueDate > today)
  const doneTasks = tasks.filter((task) => task.done)

  const sortedOpen = sortTasks(openTasks, sort, today)
  const sortedFuture = [...futureTasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const sortedDone = [...doneTasks].sort((a, b) =>
    (b.completedAt ?? '').localeCompare(a.completedAt ?? ''),
  )

  const totalMinutes = openTasks.reduce((total, task) => total + task.durationMin, 0)
  const highCount = openTasks.filter((task) => getPriority(task, today).level === 'high').length

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[25px] font-semibold leading-none tracking-tight text-ink">タスク</h1>
          <p className="mt-1.5 text-[11px] text-muted">
            前日以前の未完了は、今日へ自動で繰り越されます。
          </p>
        </div>
        <span className="mb-0.5 inline-flex shrink-0 items-baseline gap-0.5 rounded-full border border-line bg-surface px-2.5 py-1">
          <span className="font-mono text-[13px] font-semibold leading-none text-ink">{openTasks.length}</span>
          <span className="text-[9px] text-muted">件</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-line py-2.5 text-[10.5px] text-muted">
        <span>
          合計 <span className="font-mono text-[12px] text-ink">{formatHours(totalMinutes)}h</span>
        </span>
        <span>
          優先度 高 <span className="font-mono text-[12px] text-[#c0362c]">{highCount}</span>
        </span>
        <span>
          完了 <span className="font-mono text-[12px] text-ink">{doneTasks.length}</span>
        </span>
      </div>

      <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
        <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted">
          <ArrowDownWideNarrow size={13} />
          並び替え
        </span>
        {SORT_OPTIONS.map((option) => (
          <Chip
            key={option.key}
            active={sort === option.key}
            onClick={() => onChangeSort(option.key)}
          >
            {option.label}
          </Chip>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-b border-line pb-2">
        <h2 className="text-[13px] font-semibold text-ink">今日やること</h2>
        <span className="font-mono text-[10px] text-muted">{formatDuration(totalMinutes)}</span>
      </div>

      {sortedOpen.length === 0 ? (
        <div className="border-b border-line py-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e9efe7] text-[#5f7a68]">
            <Check size={22} strokeWidth={2.5} />
          </span>
          <p className="mt-3 text-[13px] font-medium text-ink">今日のタスクは片づいています</p>
          <p className="mt-1 text-[11px] text-muted">新しいタスクを追加するか、明日以降を確認しましょう。</p>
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
        <div className="divide-y divide-line">
          {sortedOpen.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              today={today}
              onToggle={onToggleTask}
              onEdit={onEditTask}
            />
          ))}
        </div>
      )}

      {sortedFuture.length > 0 && (
        <details className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 [&::-webkit-details-marker]:hidden">
            <span className="text-[12px] font-medium text-ink-soft">
              明日以降
              <span className="ml-1.5 font-mono text-[10px] text-muted">{sortedFuture.length}件</span>
            </span>
            <ChevronDown size={16} className="text-muted transition group-open:rotate-180" />
          </summary>
          <div className="divide-y divide-line border-t border-line">
            {sortedFuture.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={today}
                onToggle={onToggleTask}
                onEdit={onEditTask}
                showDue
              />
            ))}
          </div>
        </details>
      )}

      {sortedDone.length > 0 && (
        <details className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 [&::-webkit-details-marker]:hidden">
            <span className="text-[12px] font-medium text-ink-soft">
              完了済み
              <span className="ml-1.5 font-mono text-[10px] text-muted">{sortedDone.length}件</span>
            </span>
            <ChevronDown size={16} className="text-muted transition group-open:rotate-180" />
          </summary>
          <div className="divide-y divide-line border-t border-line">
            {sortedDone.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={today}
                onToggle={onToggleTask}
                onEdit={onEditTask}
                showDue
              />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
