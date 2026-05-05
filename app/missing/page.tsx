export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase'
import type { LotteryStat } from '@/types/lottery'
import MissingNumbers from '@/components/MissingNumbers'

const TYPES: Array<{ type: LotteryStat['type']; label: string; subtitle: string }> = [
  { type: '2digit', label: 'เลข 2 ตัว', subtitle: 'เลขท้าย 2 ตัวที่ค้างนานที่สุด' },
  { type: '3digit', label: 'เลข 3 ตัว', subtitle: 'เลข 3 ตัวที่ยังไม่ออกนานที่สุด' },
  { type: '6digit', label: 'เลข 6 ตัว', subtitle: 'รางวัลที่ 1 ที่ค้างนานที่สุด' },
]

async function getMissing(type: LotteryStat['type']): Promise<LotteryStat[]> {
  const { data, error } = await supabaseAdmin
    .from('lottery_stats')
    .select('*')
    .eq('type', type)
    .order('missing_draws', { ascending: false })
    .limit(10)

  if (error || !data) return []
  return data as LotteryStat[]
}

export default async function MissingPage() {
  const [twoDigit, threeDigit, sixDigit] = await Promise.all([
    getMissing('2digit'),
    getMissing('3digit'),
    getMissing('6digit'),
  ])

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-5 px-4 pt-6 pb-6">
      <header className="text-center">
        <p className="text-[14px] font-medium text-amber-600">เลขค้าง</p>
        <h1 className="text-[28px] font-bold text-gray-900">เลขที่ยังไม่ออกนานที่สุด</h1>
        <p className="mt-1 text-[15px] text-gray-500">
          สรุปจากตารางสถิติที่คำนวณไว้ล่วงหน้าใน Supabase
        </p>
      </header>

      <section className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-amber-100 px-4 py-3">
          <h2 className="text-[18px] font-semibold text-gray-800">{TYPES[0].label}</h2>
          <p className="text-[14px] text-gray-500">{TYPES[0].subtitle}</p>
        </div>
        <MissingNumbers stats={twoDigit} />
      </section>

      <section className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-amber-100 px-4 py-3">
          <h2 className="text-[18px] font-semibold text-gray-800">{TYPES[1].label}</h2>
          <p className="text-[14px] text-gray-500">{TYPES[1].subtitle}</p>
        </div>
        <MissingNumbers stats={threeDigit} />
      </section>

      <section className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-amber-100 px-4 py-3">
          <h2 className="text-[18px] font-semibold text-gray-800">{TYPES[2].label}</h2>
          <p className="text-[14px] text-gray-500">{TYPES[2].subtitle}</p>
        </div>
        <MissingNumbers stats={sixDigit} />
      </section>

      <div className="flex justify-center gap-4 text-[15px] text-amber-700">
        <Link href="/check" className="hover:underline">
          ← กลับไปค้นเลข
        </Link>
        <Link href="/history" className="hover:underline">
          ดูประวัติผลย้อนหลัง →
        </Link>
      </div>
    </main>
  )
}
