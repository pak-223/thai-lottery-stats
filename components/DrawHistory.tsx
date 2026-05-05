'use client'

import Link from 'next/link'
import type { LotteryStatHistoryEntry } from '@/types/lottery'

interface Props {
  dates: Array<string | LotteryStatHistoryEntry>
}

function toDateString(entry: string | LotteryStatHistoryEntry): string {
  return typeof entry === 'string' ? entry : entry.date
}

function formatThaiDateFull(dateStr: string): string {
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr

  const buddhistYear = date.getFullYear() + 543
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ]
  return `${date.getDate()} ${months[date.getMonth()]} ${buddhistYear}`
}

export default function DrawHistory({ dates }: Props) {
  // Show most recent first
  const sorted = dates.map(toDateString).filter(Boolean).sort((a, b) => (a > b ? -1 : 1))

  return (
    <ul className="divide-y divide-zinc-100">
      {sorted.map((dateStr) => (
        <li key={dateStr}>
          <Link
            href={`/history/${dateStr}`}
            className="flex items-center justify-between py-3 text-[16px] text-gray-700 hover:text-amber-600 active:opacity-70 transition-colors"
          >
            <span>{formatThaiDateFull(dateStr)}</span>
            <span className="text-gray-400 text-[14px]">→</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
