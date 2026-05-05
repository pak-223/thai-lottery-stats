'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { LotteryStatHistoryEntry } from '@/types/lottery'

interface Props {
  history: Array<string | LotteryStatHistoryEntry>
}

function toDateString(entry: string | LotteryStatHistoryEntry): string {
  return typeof entry === 'string' ? entry : entry.date
}

function buildYearlyData(history: Array<string | LotteryStatHistoryEntry>) {
  const counts: Record<string, number> = {}
  for (const entry of history) {
    const dateStr = toDateString(entry)
    const year = new Date(dateStr).getFullYear()
    if (!isNaN(year)) {
      const buddhistYear = String(year + 543)
      counts[buddhistYear] = (counts[buddhistYear] ?? 0) + 1
    }
  }
  return Object.entries(counts)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([year, count]) => ({ year, count }))
}

export default function FrequencyChart({ history }: Props) {
  const data = buildYearlyData(history)

  if (data.length === 0) {
    return (
      <p className="text-gray-400 text-[15px] text-center py-4">
        ยังไม่มีข้อมูล
      </p>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <XAxis
          dataKey="year"
          tick={{ fontSize: 12, fill: '#6b7280' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 12, fill: '#6b7280' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: '#fef3c7' }}
          contentStyle={{
            borderRadius: 10,
            border: '1px solid #fde68a',
            fontSize: 14,
          }}
          formatter={(value) => [`${Number(value ?? 0)} ครั้ง`, 'ออก']}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={false}>
          {data.map((_, index) => (
            <Cell key={index} fill="#f59e0b" />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
