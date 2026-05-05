'use client'

import type { LotteryResult } from '@/types/lottery'

interface Props {
  result: LotteryResult
}

function formatThaiDate(dateStr: string): string {
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr

  const buddhistYear = date.getFullYear() + 543
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ]
  return `${date.getDate()} ${months[date.getMonth()]} ${buddhistYear}`
}

export default function LotteryResultCard({ result }: Props) {
  const thaiDate = formatThaiDate(result.draw_date)
  const first = result.first || '-'
  const last2 = result.last2 || '-'

  async function handleShare() {
    const text =
      `ผลหวย ${thaiDate}\n` +
      `รางวัลที่ 1: ${first}\n` +
      `2 ตัวล่าง: ${last2}\n` +
      `3 ตัวหน้า: ${result.last3f.join(', ')}\n` +
      `3 ตัวท้าย: ${result.last3b.join(', ')}`

    if (navigator.share) {
      await navigator.share({ title: 'ผลหวยไทย', text })
    } else {
      await navigator.clipboard.writeText(text)
      alert('คัดลอกข้อความแล้ว')
    }
  }

  return (
    <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-amber-700">ผลล่าสุด</p>
          <p className="mt-1 text-[20px] font-bold text-slate-950">{thaiDate}</p>
          <p className="mt-1 text-[13px] text-slate-500">อ้างอิงข้อมูลจากสำนักงานสลากฯ (GLO)</p>
        </div>
        <button
          onClick={handleShare}
          className="min-h-0 rounded-full border border-slate-200 bg-white px-3 py-2 text-[14px] font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          แชร์
        </button>
      </div>

      <div className="px-5 py-6 text-center">
        <p className="text-[15px] text-slate-500">รางวัลที่ 1</p>
        <p className="mt-1 text-[48px] font-bold tracking-[0.18em] text-slate-950 sm:text-[60px]">
          {first}
        </p>
      </div>

      <div className="grid gap-3 px-5 pb-5 sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-50 p-4 text-center">
          <p className="text-[13px] text-slate-500">2 ตัวล่าง</p>
          <p className="mt-1 text-[28px] font-bold text-slate-950">{last2}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4 text-center">
          <p className="text-[13px] text-slate-500">3 ตัวหน้า</p>
          <p className="mt-1 text-[22px] font-bold text-slate-950">{result.last3f.join(', ') || '-'}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4 text-center">
          <p className="text-[13px] text-slate-500">3 ตัวท้าย</p>
          <p className="mt-1 text-[22px] font-bold text-slate-950">{result.last3b.join(', ') || '-'}</p>
        </div>
      </div>

      {result.near1.length > 0 && (
        <div className="border-t border-slate-100 px-5 py-3 text-center text-[14px] text-slate-500">
          เลขใกล้รางวัลที่ 1: <span className="font-semibold text-slate-800">{result.near1.join(', ')}</span>
        </div>
      )}
    </div>
  )
}
