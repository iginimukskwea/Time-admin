import { useEffect, useMemo, useState } from 'react'
import { AddFab, AppHeader, BottomNav } from './components/Chrome'
import { useNow } from './hooks/useNow'
import { dateKey, weekdayOf } from './lib/date'
import { getRegularsForDate, overrideKey } from './lib/regulars'
import { seedRegulars, seedTasks } from './lib/seed'
import { useStoredState } from './lib/storage'
import { ExceptionSheet } from './sheets/ExceptionSheet'
import { RegularActionSheet } from './sheets/RegularActionSheet'
import { RegularSheet } from './sheets/RegularSheet'
import { TaskSheet } from './sheets/TaskSheet'
import { TasksView } from './views/TasksView'
import { TodayView } from './views/TodayView'
import { RegularView } from './views/RegularView'
import type {
  DayOverride,
  Overrides,
  RegularEvent,
  ResolvedRegular,
  SortKey,
  Tab,
  Task,
  Weekday,
} from './types'

export default function App() {
  const [tab, setTab] = useState<Tab>('today')
  const [tasks, setTasks] = useStoredState<Task[]>('time-admin.tasks.v1', seedTasks)
  const [regulars, setRegulars] = useStoredState<RegularEvent[]>(
    'time-admin.regulars.v1',
    seedRegulars,
  )
  const [overrides, setOverrides] = useStoredState<Overrides>('time-admin.overrides.v1', {})
  const [sort, setSort] = useStoredState<SortKey>('time-admin.sort.v1', 'priority')

  const [taskSheet, setTaskSheet] = useState<{ task?: Task } | null>(null)
  const [regularSheet, setRegularSheet] = useState<{ regular?: RegularEvent } | null>(null)
  const [actionRegular, setActionRegular] = useState<ResolvedRegular | null>(null)
  const [exceptionRegular, setExceptionRegular] = useState<ResolvedRegular | null>(null)

  const clock = useNow(30_000)
  const today = dateKey(clock)

  const [regularWeekday, setRegularWeekday] = useState<Weekday>(() =>
    weekdayOf(dateKey(new Date())),
  )

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab])

  const resolvedRegulars = useMemo(
    () => getRegularsForDate(regulars, today, overrides),
    [regulars, today, overrides],
  )

  const saveTask = (next: Task) => {
    setTasks((current) =>
      current.some((task) => task.id === next.id)
        ? current.map((task) => (task.id === next.id ? next : task))
        : [...current, next],
    )
  }

  const deleteTask = (id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  const toggleTask = (id: string) => {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) return task
        const done = !task.done
        return {
          ...task,
          done,
          completedAt: done ? new Date().toISOString() : undefined,
        }
      }),
    )
  }

  const saveRegular = (event: RegularEvent) => {
    setRegulars((current) =>
      current.some((regular) => regular.id === event.id)
        ? current.map((regular) => (regular.id === event.id ? event : regular))
        : [...current, event],
    )
    resetOverride(event.id)
  }

  const deleteRegular = (id: string) => {
    setRegulars((current) => current.filter((regular) => regular.id !== id))
    setOverrides((current) => {
      const next: Overrides = {}
      for (const [key, value] of Object.entries(current)) {
        if (!key.endsWith(`|${id}`)) next[key] = value
      }
      return next
    })
  }

  const setOverride = (regularId: string, patch: DayOverride) => {
    setOverrides((current) => {
      const key = overrideKey(today, regularId)
      return { ...current, [key]: { ...current[key], ...patch } }
    })
  }

  const resetOverride = (regularId: string) => {
    setOverrides((current) => {
      const key = overrideKey(today, regularId)
      if (!(key in current)) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  // Removes only the skip flag, keeping a time change made for today.
  const restoreRegular = (regularId: string) => {
    setOverrides((current) => {
      const key = overrideKey(today, regularId)
      const existing = current[key]
      if (existing && (existing.start || existing.end)) {
        return { ...current, [key]: { start: existing.start, end: existing.end } }
      }
      if (!(key in current)) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const openCreate = () => {
    if (tab === 'regular') setRegularSheet({})
    else setTaskSheet({})
  }

  return (
    <div className="min-h-dvh bg-paper">
      <AppHeader today={today} />

      <main className="mx-auto max-w-[520px] px-4 pb-[calc(128px+env(safe-area-inset-bottom))]">
        {tab === 'today' && (
          <TodayView
            today={today}
            regulars={resolvedRegulars}
            tasks={tasks}
            onToggleTask={toggleTask}
            onEditTask={(task) => setTaskSheet({ task })}
            onOpenRegularActions={setActionRegular}
            onRestoreRegular={restoreRegular}
            onAddTask={() => setTaskSheet({})}
          />
        )}

        {tab === 'tasks' && (
          <TasksView
            tasks={tasks}
            today={today}
            sort={sort}
            onChangeSort={setSort}
            onToggleTask={toggleTask}
            onEditTask={(task) => setTaskSheet({ task })}
            onAddTask={() => setTaskSheet({})}
          />
        )}

        {tab === 'regular' && (
          <RegularView
            regulars={regulars}
            today={today}
            weekday={regularWeekday}
            onSelectWeekday={setRegularWeekday}
            onEditRegular={(regular) => setRegularSheet({ regular })}
            onAddRegular={() => setRegularSheet({})}
          />
        )}
      </main>

      <AddFab
        label={tab === 'regular' ? 'レギュラー予定を追加' : 'タスクを追加'}
        onClick={openCreate}
      />
      <BottomNav tab={tab} onChange={setTab} />

      {taskSheet && (
        <TaskSheet
          task={taskSheet.task}
          today={today}
          onClose={() => setTaskSheet(null)}
          onSave={saveTask}
          onDelete={deleteTask}
        />
      )}

      {regularSheet && (
        <RegularSheet
          regular={regularSheet.regular}
          defaultWeekday={regularWeekday}
          onClose={() => setRegularSheet(null)}
          onSave={saveRegular}
          onDelete={deleteRegular}
        />
      )}

      {actionRegular && (
        <RegularActionSheet
          regular={actionRegular}
          onClose={() => setActionRegular(null)}
          onSkip={() => {
            setOverride(actionRegular.id, { skipped: true })
            setActionRegular(null)
          }}
          onRestore={() => {
            restoreRegular(actionRegular.id)
            setActionRegular(null)
          }}
          onResetOverride={() => {
            resetOverride(actionRegular.id)
            setActionRegular(null)
          }}
          onEditTime={() => {
            setExceptionRegular(actionRegular)
            setActionRegular(null)
          }}
          onEditRegular={() => {
            setRegularSheet({ regular: actionRegular.base })
            setActionRegular(null)
          }}
        />
      )}

      {exceptionRegular && (
        <ExceptionSheet
          regular={exceptionRegular}
          onClose={() => setExceptionRegular(null)}
          onSave={(start, end) => {
            setOverride(exceptionRegular.id, { start, end, skipped: false })
          }}
          onReset={() => resetOverride(exceptionRegular.id)}
        />
      )}
    </div>
  )
}
