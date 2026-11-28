export type Tab = 'today' | 'tasks' | 'regular'

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface RegularEvent {
  id: string
  title: string
  weekdays: Weekday[]
  start: string
  end: string
  color: string
}

export interface ResolvedRegular {
  id: string
  title: string
  start: string
  end: string
  color: string
  base: RegularEvent
  skipped: boolean
  overridden: boolean
}

export interface DayOverride {
  skipped?: boolean
  start?: string
  end?: string
}

export type Overrides = Record<string, DayOverride>

export interface Task {
  id: string
  title: string
  dueDate: string
  durationMin: number
  start?: string
  end?: string
  notes?: string
  done: boolean
  createdAt: string
  completedAt?: string
}

export type SortKey = 'priority' | 'delay' | 'duration'

export type PriorityLevel = 'high' | 'medium' | 'low'

export interface TaskPriority {
  level: PriorityLevel
  score: number
  delay: number
  hours: number
  heavy: boolean
  reason: string
}
