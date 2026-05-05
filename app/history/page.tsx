export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase'
import type { LotteryResult } from '@/types/lottery'
import LotteryResultCard from '@/components/LotteryResultCard'

export const metadata: Metadata = {
  title: 'ผลสลากกินแบ่งรัฐบาลย้อนหลัง | หวยไทย',
  description: 'ผลหวยย้อนหลังทุกงวด รางวัลที่ 1 เลขท้าย 2 ตัว 3 ตัว จากสำนักงานสลากกินแบ่งรัฐบาล',
  alternates: { canonical: '/history' },
}

async function getHistory(): Promise<LotteryResult[]> {
  const { data, error } = await supabaseAdmin
    .from('lottery_results')
    .select('draw_date, first, last2, last3f, last3b, near1, second, third, fourth, fifth, pdf_url, youtube_url')
    .order('draw_date', { ascending: false })
    .limit(20)

  if (error || !data) return []
  return data as LotteryResult[]
}

function formatThaiDateShort(dateStr: string): string {
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  const buddhistYear = date.getFullYear() + 543
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ]
  return `${date.getDate()} ${months[date.getMonth()]} ${buddhistYear}`
}

export default async function HistoryPage() {
  const history = await getHistory()
  const latest = history[0]
  const rest = history.slice(1)

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pt-5 pb-10 sm:px-6">
      <header>
        <p className="text-[14px] font-semibold text-amber-700">ผลสลากกินแบ่งรัฐบาล</p>
        <h1 className="mt-0.5 text-[28px] font-bold text-slate-950">ผลย้อนหลัง</h1>
        <p className="mt-1 text-[15px] text-slate-500">
          ข้อมูลจาก GLO · กดแต่ละงวดเพื่อดูรายละเอียดรางวัลทั้งหมด
        </p>
      </header>

      {latest ? (
        <section>
          <LotteryResultCard result={latest} />
        </section>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center text-slate-400">
          ยังไม่มีข้อมูลผลหวยในระบบ
        </div>
      )}

      {rest.length > 0 && (
        <section className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-[18px] font-bold text-slate-950">งวดก่อนหน้า</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {rest.map((row) => (
              <li key={row.draw_date}>
                <Link
                  href={`/history/${row.draw_date}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                >
                  <span className="text-[15px] font-semibold text-slate-800">
                    {formatThaiDateShort(row.draw_date)}
                  </span>
                  <div className="flex items-center gap-3 text-right">
                    <div className="hidden sm:block">
                      <span className="text-[12px] text-slate-400">ท้าย 3 ตัว </span>
                      <span className="text-[13px] font-semibold text-slate-600">
                        {row.last3b.join(' · ') || '-'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[12px] text-slate-400">ท้าย 2 ตัว </span>
                      <span className="text-[16px] font-bold text-slate-900">{row.last2 || '-'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[12px] text-slate-400">รางวัลที่ 1</span>
                      <p className="text-[15px] font-bold tracking-wider text-amber-700">{row.first || '-'}</p>
                    </div>
                    <span className="text-slate-300 text-[14px]">→</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex justify-center gap-4 text-[15px] text-amber-700">
        <Link href="/check" className="hover:underline">← ตรวจหวย</Link>
        <Link href="/missing" className="hover:underline">เลขค้าง →</Link>
      </div>
    </main>
  )
}
