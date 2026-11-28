import type { SortKey, Task, TaskPriority } from '../types'
import { delayDays } from './date'

export const PRIORITY_LABEL: Record<TaskPriority['level'], string> = {
  high: '高',
  medium: '中',
  low: '低',
}

export function getPriority(
  task: Pick<Task, 'dueDate' | 'durationMin'>,
  today: string,
): TaskPriority {
  const delay = delayDays(task.dueDate, today)
  const hours = task.durationMin / 60
  const heavy = hours >= 2
  const score = delay * 14 + hours * 6 + (heavy ? 6 : 0)
  const level = score >= 30 ? 'high' : score >= 12 ? 'medium' : 'low'

  const reasons: string[] = []
  if (delay > 0) reasons.push(`${delay}日遅れ`)
  if (heavy) reasons.push('2時間以上')
  if (reasons.length === 0) reasons.push('余裕あり')

  return {
    level,
    score,
    delay,
    hours,
    heavy,
    reason: reasons.join('・'),
  }
}

export function sortTasks(tasks: Task[], key: SortKey, today: string) {
  const scored = tasks.map((task) => ({ task, priority: getPriority(task, today) }))

  scored.sort((a, b) => {
    if (key === 'delay') {
      return (
        b.priority.delay - a.priority.delay ||
        b.priority.score - a.priority.score ||
        b.task.durationMin - a.task.durationMin
      )
    }
    if (key === 'duration') {
      return (
        b.task.durationMin - a.task.durationMin ||
        b.priority.score - a.priority.score ||
        b.priority.delay - a.priority.delay
      )
    }
    return (
      b.priority.score - a.priority.score ||
      b.priority.delay - a.priority.delay ||
      b.task.durationMin - a.task.durationMin
    )
  })

  return scored.map(({ task }) => task)
}
