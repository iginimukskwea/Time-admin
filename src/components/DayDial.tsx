import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { useNow } from '../hooks/useNow'
import {
  formatDateJP,
  formatDuration,
  minutesOf,
  pad2,
  segmentsOf,
  timeContains,
} from '../lib/date'
import type { ResolvedRegular, Task } from '../types'

const CX = 200
const CY = 200

const HOUR_INNER = 150
const HOUR_OUTER = 157
const HOUR_NOW = 175
const REG_INNER = 112
const REG_OUTER = 146
const TASK_INNER = 94
const TASK_OUTER = 108
const CENTER_R = 86

function polar(radius: number, degrees: number) {
  const radians = ((degrees - 90) * Math.PI) / 180
  return [CX + radius * Math.cos(radians), CY + radius * Math.sin(radians)] as const
}

function ringPath(
  innerRadius: number,
  outerRadius: number,
  startMinute: number,
  endMinute: number,
  gapDegrees = 0,
) {
  let start = (startMinute / 1440) * 360
  let end = (endMinute / 1440) * 360
  const span = end - start
  if (span <= 0) return ''

  const gap = Math.min(gapDegrees, Math.max(0, span / 2 - 0.08))
  start += gap
  end -= gap
  if (end <= start) return ''

  const largeArc = end - start > 180 ? 1 : 0
  const [x1, y1] = polar(outerRadius, start)
  const [x2, y2] = polar(outerRadius, end)
  const [x3, y3] = polar(innerRadius, end)
  const [x4, y4] = polar(innerRadius, start)

  return [
    `M ${x1} ${y1}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ')
}

interface RegularSegment {
  kind: 'regular'
  key: string
  item: ResolvedRegular
  from: number
  to: number
}

interface TaskSegment {
  kind: 'task'
  key: string
  item: Task
  from: number
  to: number
}

interface DayDialProps {
  date: string
  regulars: ResolvedRegular[]
  tasks: Task[]
}

function minutesLeft(start: string, end: string, nowMinutes: number) {
  const segment = segmentsOf(start, end).find(([from, to]) => nowMinutes >= from && nowMinutes < to)
  return segment ? Math.max(0, Math.ceil(segment[1] - nowMinutes)) : 0
}

export function DayDial({ date, regulars, tasks }: DayDialProps) {
  const now = useNow(1000)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)

  const nowMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60
  const nowHour = Math.floor(nowMinutes / 60) % 24
  const handAngle = (nowMinutes / 1440) * 360

  const regularSegments = useMemo(() => {
    const segments: RegularSegment[] = []
    for (const regular of regulars) {
      if (regular.skipped) continue
      for (const [from, to] of segmentsOf(regular.start, regular.end)) {
        segments.push({ kind: 'regular', key: `regular:${regular.id}:${from}`, item: regular, from, to })
      }
    }
    return segments
  }, [regulars])

  const taskSegments = useMemo(() => {
    const segments: TaskSegment[] = []
    for (const task of tasks) {
      if (!task.start || !task.end) continue
      for (const [from, to] of segmentsOf(task.start, task.end)) {
        segments.push({ kind: 'task', key: `task:${task.id}:${from}`, item: task, from, to })
      }
    }
    return segments
  }, [tasks])

  const focused = [...regularSegments, ...taskSegments].find((segment) => segment.key === focusedKey)

  const activeRegular = regulars.find(
    (regular) => !regular.skipped && timeContains(regular.start, regular.end, nowMinutes),
  )
  const activeTask = tasks.find(
    (task) => !task.done && task.start && task.end && timeContains(task.start, task.end, nowMinutes),
  )

  const nextCandidates = [
    ...regulars
      .filter((regular) => !regular.skipped && minutesOf(regular.start) > nowMinutes)
      .map((regular) => ({ title: regular.title, start: regular.start, minute: minutesOf(regular.start) })),
    ...tasks
      .filter((task) => !task.done && task.start && minutesOf(task.start) > nowMinutes)
      .map((task) => ({ title: task.title, start: task.start as string, minute: minutesOf(task.start as string) })),
  ].sort((a, b) => a.minute - b.minute)
  const next = nextCandidates[0]

  let nowTitle = '予定なし'
  let nowSub = next ? `次は ${next.start} ${next.title}` : '今日の予定はここまで'
  if (activeRegular) {
    nowTitle = activeRegular.title
    nowSub = `${activeRegular.end}まで · あと${formatDuration(minutesLeft(activeRegular.start, activeRegular.end, nowMinutes))}`
  } else if (activeTask && activeTask.start && activeTask.end) {
    nowTitle = activeTask.title
    nowSub = `${activeTask.end}まで · あと${formatDuration(minutesLeft(activeTask.start, activeTask.end, nowMinutes))}`
  }

  const timeLabel = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`
  const secondLabel = pad2(now.getSeconds())

  const toggleFocus = (key: string) => setFocusedKey((current) => (current === key ? null : key))

  return (
    <div>
      <div className="relative mx-auto w-full max-w-[372px]">
        <svg
          viewBox="0 0 400 400"
          className="block h-auto w-full select-none"
          role="img"
          aria-label="24時間の予定を表す円グラフ"
        >
          <title>24時間ダイヤル</title>
          <defs>
            <radialGradient id="dial-face" cx="38%" cy="30%" r="82%">
              <stop offset="0%" stopColor="#1d2a25" />
              <stop offset="68%" stopColor="#131c19" />
              <stop offset="100%" stopColor="#0e1614" />
            </radialGradient>
            <filter id="dial-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>

          <circle cx={CX} cy={CY} r={CENTER_R + 1.5} fill="url(#dial-face)" stroke="#2b3a34" strokeWidth="1" />

          {Array.from({ length: 24 }, (_, hour) => {
            const isNow = hour === nowHour
            const isPast = hour < nowHour
            return (
              <path
                key={hour}
                d={ringPath(
                  HOUR_INNER,
                  isNow ? HOUR_NOW : HOUR_OUTER,
                  hour * 60,
                  (hour + 1) * 60,
                  isNow ? 0.5 : 0.85,
                )}
                fill={isNow ? '#ef4444' : isPast ? '#1c2824' : '#273530'}
              />
            )
          })}

          {nowHour !== undefined && (
            <path
              d={ringPath(HOUR_NOW + 1, HOUR_NOW + 10, nowHour * 60, (nowHour + 1) * 60, 1.6)}
              fill="#ef4444"
              opacity="0.22"
              filter="url(#dial-glow)"
            />
          )}

          <circle cx={CX} cy={CY} r={HOUR_INNER - 1} fill="none" stroke="#0d1513" strokeWidth="1.5" />
          <circle cx={CX} cy={CY} r={REG_OUTER + 1} fill="none" stroke="#2a3933" strokeWidth="0.7" />
          <circle cx={CX} cy={CY} r={REG_INNER - 1} fill="none" stroke="#2a3933" strokeWidth="0.7" />
          <circle cx={CX} cy={CY} r={TASK_OUTER + 1} fill="none" stroke="#2a3933" strokeWidth="0.7" />
          <circle cx={CX} cy={CY} r={TASK_INNER - 1} fill="none" stroke="#2a3933" strokeWidth="0.7" />

          {regularSegments.map((segment) => {
            const isFocused = segment.key === focusedKey
            const isActive = timeContains(segment.item.start, segment.item.end, nowMinutes)
            return (
              <path
                key={segment.key}
                d={ringPath(
                  REG_INNER - (isFocused ? 1.5 : 0),
                  REG_OUTER + (isFocused ? 3 : 0),
                  segment.from,
                  segment.to,
                  1.15,
                )}
                fill={segment.item.color}
                fillOpacity="0.92"
                stroke={isFocused ? '#f5f7f2' : isActive ? '#ef4444' : '#121a18'}
                strokeWidth={isFocused ? 1.6 : isActive ? 1.6 : 0.7}
                role="button"
                tabIndex={0}
                aria-label={`${segment.item.title} ${segment.item.start}から${segment.item.end}`}
                onClick={() => toggleFocus(segment.key)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    toggleFocus(segment.key)
                  }
                }}
                className="cursor-pointer outline-none focus-visible:opacity-80"
              />
            )
          })}

          {taskSegments.map((segment) => {
            const isFocused = segment.key === focusedKey
            const isActive =
              !segment.item.done &&
              segment.item.start !== undefined &&
              segment.item.end !== undefined &&
              timeContains(segment.item.start, segment.item.end, nowMinutes)
            return (
              <path
                key={segment.key}
                d={ringPath(
                  TASK_INNER - (isFocused ? 1.5 : 0),
                  TASK_OUTER + (isFocused ? 2.5 : 0),
                  segment.from,
                  segment.to,
                  1,
                )}
                fill={segment.item.done ? '#5d6d66' : '#3fb9a1'}
                fillOpacity={segment.item.done ? 0.35 : 0.95}
                stroke={isFocused ? '#f5f7f2' : isActive ? '#ef4444' : '#121a18'}
                strokeWidth={isFocused || isActive ? 1.5 : 0.6}
                role="button"
                tabIndex={0}
                aria-label={`タスク ${segment.item.title} ${segment.item.start}から${segment.item.end}`}
                onClick={() => toggleFocus(segment.key)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    toggleFocus(segment.key)
                  }
                }}
                className="cursor-pointer outline-none focus-visible:opacity-80"
              />
            )
          })}

          {[0, 6, 12, 18].map((hour) => {
            const [x, y] = polar(189, hour * 15)
            return (
              <text
                key={hour}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#78877f"
                fontFamily="'IBM Plex Mono', monospace"
                fontSize="10"
              >
                {hour}
              </text>
            )
          })}

          <g transform={`rotate(${handAngle} ${CX} ${CY})`}>
            <line
              x1={CX}
              y1={CY - CENTER_R - 2}
              x2={CX}
              y2={CY - HOUR_NOW - 2}
              stroke="#ff6b6b"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.9"
            />
            <circle cx={CX} cy={CY - HOUR_NOW - 2} r="2.6" fill="#ef4444" />
          </g>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-[42%] text-center">
            <div className="font-mono text-[clamp(26px,8.6vw,34px)] font-medium leading-none tracking-tight text-white tabular-nums">
              {timeLabel}
              <span className="ml-0.5 align-top text-[9px] font-normal text-white/45">:{secondLabel}</span>
            </div>
            <p className="mt-1 text-[9px] leading-none text-white/45">{formatDateJP(date)}</p>
            <div className="mt-2 border-t border-white/10 pt-2">
              <p className="text-[9px] leading-none text-white/45">いま</p>
              <p className="mt-1 truncate text-[11.5px] font-medium leading-tight text-white/95">{nowTitle}</p>
              <p className="mt-0.5 truncate font-mono text-[9.5px] leading-tight text-white/55">{nowSub}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-1 flex min-h-8 items-center justify-between gap-2 px-1">
        {focused ? (
          <>
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    focused.kind === 'regular'
                      ? focused.item.color
                      : focused.item.done
                        ? '#5d6d66'
                        : '#3fb9a1',
                }}
              />
              <span className="truncate text-[11px] font-medium text-white/85">
                {focused.kind === 'regular' ? focused.item.title : focused.item.title}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-white/40">
                {focused.item.start}–{focused.item.end}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFocusedKey(null)}
              aria-label="詳細を閉じる"
              className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/40 transition hover:bg-white/10 active:scale-95"
            >
              <X size={13} />
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3.5 text-[10.5px] text-white/55">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    background:
                      'conic-gradient(#5c8df6 0 33%, #e0a93f 33% 66%, #e4795e 66% 100%)',
                  }}
                />
                レギュラー
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                タスク
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                いま
              </span>
            </div>
            <span className="font-mono text-[9.5px] text-white/35">タップで詳細</span>
          </>
        )}
      </div>
    </div>
  )
}
