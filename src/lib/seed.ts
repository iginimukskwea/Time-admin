import type { RegularEvent, Task } from '../types'
import { addDaysKey, todayKey } from './date'

export function seedRegulars(): RegularEvent[] {
  return [
    {
      id: 'seed-sleep',
      title: '睡眠',
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      start: '23:30',
      end: '07:00',
      color: '#6fc2e8',
    },
    {
      id: 'seed-school',
      title: '学校',
      weekdays: [1, 2, 3, 4, 5],
      start: '08:40',
      end: '15:30',
      color: '#5c8df6',
    },
    {
      id: 'seed-work',
      title: 'アルバイト',
      weekdays: [2, 4, 6],
      start: '17:00',
      end: '21:00',
      color: '#e0a93f',
    },
    {
      id: 'seed-club',
      title: 'サークル',
      weekdays: [3],
      start: '16:30',
      end: '18:30',
      color: '#e4795e',
    },
    {
      id: 'seed-training',
      title: '筋トレ',
      weekdays: [1, 3, 5],
      start: '07:00',
      end: '07:30',
      color: '#a3b86c',
    },
  ]
}

export function seedTasks(): Task[] {
  const today = todayKey()
  const now = new Date().toISOString()

  return [
    {
      id: 'seed-task-report',
      title: '統計学レポート',
      dueDate: addDaysKey(today, -2),
      durationMin: 120,
      start: '10:00',
      end: '12:00',
      notes: '第4章の分析結果をまとめて提出する',
      done: false,
      createdAt: now,
    },
    {
      id: 'seed-task-math',
      title: '数学の課題プリント',
      dueDate: today,
      durationMin: 60,
      start: '13:00',
      end: '14:00',
      done: false,
      createdAt: now,
    },
    {
      id: 'seed-task-slides',
      title: 'プレゼン資料のたたき台',
      dueDate: today,
      durationMin: 120,
      start: '15:00',
      end: '17:00',
      notes: '構成とグラフだけ先に作る',
      done: false,
      createdAt: now,
    },
    {
      id: 'seed-task-book',
      title: '教科書の返却',
      dueDate: addDaysKey(today, 1),
      durationMin: 30,
      done: false,
      createdAt: now,
    },
    {
      id: 'seed-task-mail',
      title: '先生にメール返信',
      dueDate: today,
      durationMin: 15,
      done: true,
      createdAt: now,
      completedAt: now,
    },
  ]
}
