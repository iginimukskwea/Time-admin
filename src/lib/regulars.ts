import type { DayOverride, Overrides, RegularEvent, ResolvedRegular } from '../types'
import { minutesOf, weekdayOf } from './date'

export const EVENT_COLORS = [
  '#5c8df6',
  '#3fb9a1',
  '#e0a93f',
  '#e4795e',
  '#6fc2e8',
  '#a3b86c',
]

export function overrideKey(date: string, regularId: string) {
  return `${date}|${regularId}`
}

export function getRegularsForDate(
  regulars: RegularEvent[],
  date: string,
  overrides: Overrides,
): ResolvedRegular[] {
  const weekday = weekdayOf(date)

  return regulars
    .filter((event) => event.weekdays.includes(weekday))
    .map((event) => {
      const override: DayOverride | undefined = overrides[overrideKey(date, event.id)]
      return {
        id: event.id,
        title: event.title,
        start: override?.start ?? event.start,
        end: override?.end ?? event.end,
        color: event.color,
        base: event,
        skipped: Boolean(override?.skipped),
        overridden: Boolean(override && (override.start || override.end)),
      }
    })
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start))
}
