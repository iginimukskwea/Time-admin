import type { Weekday } from '../types'

export const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'] as const
export const WEEKDAY_FULL = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'] as const
export const WEEK_ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0]

export function pad2(value: number) {
  return String(value).padStart(2, '0')
}

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function todayKey() {
  return dateKey(new Date())
}

export function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDaysKey(key: string, days: number) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return dateKey(date)
}

export function weekdayOf(key: string): Weekday {
  return parseDateKey(key).getDay() as Weekday
}

export function diffDays(from: string, to: string) {
  return Math.round((parseDateKey(to).getTime() - parseDateKey(from).getTime()) / 86_400_000)
}

export function delayDays(dueDate: string, today: string) {
  return Math.max(0, diffDays(dueDate, today))
}

export function minutesOf(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function timeOf(totalMinutes: number) {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440
  return `${pad2(Math.floor(wrapped / 60))}:${pad2(wrapped % 60)}`
}

export function addMinutes(time: string, minutes: number) {
  return timeOf(minutesOf(time) + minutes)
}

export function formatDuration(minutes: number, style: 'short' | 'long' = 'short') {
  if (minutes <= 0) return style === 'short' ? '0m' : '0分'
  if (style === 'long') {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours === 0) return `${mins}分`
    if (mins === 0) return `${hours}時間`
    return `${hours}時間${mins}分`
  }
  if (minutes < 60) return `${minutes}m`
  const hours = minutes / 60
  if (minutes % 60 === 0) return `${hours}h`
  if (minutes % 30 === 0) return `${hours}h`
  return `${Math.floor(hours)}h${minutes % 60}m`
}

export function formatHours(minutes: number) {
  const hours = minutes / 60
  return Number.isInteger(hours) ? String(hours) : hours.toFixed(1).replace(/\.0$/, '')
}

export function formatDateShort(key: string) {
  const date = parseDateKey(key)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

export function formatDateJP(key: string) {
  const date = parseDateKey(key)
  return `${date.getMonth() + 1}月${date.getDate()}日（${WEEKDAY_LABELS[date.getDay()]}）`
}

export function formatDateLong(key: string) {
  const date = parseDateKey(key)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export function formatWeekday(key: string) {
  return WEEKDAY_FULL[weekdayOf(key)]
}

export function formatDueLabel(dueDate: string, today: string) {
  const diff = diffDays(today, dueDate)
  if (diff === 0) return '今日'
  if (diff === 1) return '明日'
  if (diff === -1) return '昨日'
  return formatDateShort(dueDate)
}

export function segmentsOf(start: string, end: string): [number, number][] {
  const from = minutesOf(start)
  const to = minutesOf(end)
  if (from === to) return []
  if (to > from) return [[from, to]]
  return [
    [from, 1440],
    [0, to],
  ]
}

export function timeContains(start: string, end: string, nowMinutes: number) {
  return segmentsOf(start, end).some(([from, to]) => nowMinutes >= from && nowMinutes < to)
}

export function unionMinutes(segments: [number, number][]) {
  const sorted = [...segments].sort((a, b) => a[0] - b[0])
  let total = 0
  let start = -1
  let end = -1

  for (const [from, to] of sorted) {
    if (from > end) {
      if (end > start) total += end - start
      start = from
      end = to
    } else {
      end = Math.max(end, to)
    }
  }
  if (end > start) total += end - start
  return total
}

export function roundToQuarter(date: Date) {
  const minutes = date.getHours() * 60 + date.getMinutes()
  return timeOf(Math.floor(minutes / 15) * 15)
}

export function remainingLabel(end: string, nowMinutes: number) {
  const [from, to] = minutesOf(end) > nowMinutes ? [nowMinutes, minutesOf(end)] : [nowMinutes, 1440]
  return formatDuration(Math.max(0, to - from))
}
