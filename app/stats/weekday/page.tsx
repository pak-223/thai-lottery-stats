export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

import Link from 'next/link'
import type { Metadata } from 'next'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { LotteryResult } from '@/types/lottery'

export const metadata: Metadata = {
  title: 'สถิติหวยออกตามวัน จันทร์-อาทิตย์ | หวยไทยย้อนหลัง',
  description:
    'ดูสถิติหวยออกตามวันจันทร์ อังคาร พุธ พฤหัส ศุกร์ เสาร์ อาทิตย์ พร้อมเลขท้าย 2 ตัวและเลข 3 ตัวที่ออกบ่อยจากข้อมูลย้อนหลัง',
}

type WeekdayKey = 0 | 1 | 2 | 3 | 4 | 5 | 6

type FrequencyItem = {
  number: string
  count: number
}

type WeekdayBucket = {
  key: WeekdayKey
  label: string
  shortLabel: string
  draws: LotteryResult[]
  last2Top: FrequencyItem[]
  first2Top: FrequencyItem[]
  threeDigitTop: FrequencyItem[]
}

const WEEKDAYS: Array<{ key: WeekdayKey; label: string; shortLabel: string }> = [
  { key: 1, label: 'วันจันทร์', shortLabel: 'จันทร์' },
  { key: 2, label: 'วันอังคาร', shortLabel: 'อังคาร' },
  { key: 3, label: 'วันพุธ', shortLabel: 'พุธ' },
  { key: 4, label: 'วันพฤหัสบดี', shortLabel: 'พฤหัส' },
  { key: 5, label: 'วันศุกร์', shortLabel: 'ศุกร์' },
  { key: 6, label: 'วันเสาร์', shortLabel: 'เสาร์' },
  { key: 0, label: 'วันอาทิตย์', shortLabel: 'อาทิตย์' },
]

function formatThaiDateShort(dateStr: string): string {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr

  const buddhistYear = date.getFullYear() + 543
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ]
  return `${date.getDate()} ${months[date.getMonth()]} ${buddhistYear}`
}

function getWeekdayKey(dateStr: string): WeekdayKey | null {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return null
  return date.getDay() as WeekdayKey
}

function addCount(counts: Map<string, number>, value?: string | null) {
  if (!value) return
  counts.set(value, (counts.get(value) ?? 0) + 1)
}

function topItems(counts: Map<string, number>, limit = 5): FrequencyItem[] {
  return Array.from(counts.entries())
    .map(([number, count]) => ({ number, count }))
    .sort((a, b) => b.count - a.count || a.number.localeCompare(b.number))
    .slice(0, limit)
}

function buildFrequency(draws: LotteryResult[]) {
  const last2 = new Map<string, number>()
  const first2 = new Map<string, number>()
  const threeDigit = new Map<string, number>()

  for (const draw of draws) {
    addCount(last2, draw.last2)
    addCount(first2, draw.first?.slice(-2))

    for (const number of draw.last3f ?? []) addCount(threeDigit, number)
    for (const number of draw.last3b ?? []) addCount(threeDigit, number)
  }

  return {
    last2Top: topItems(last2),
    first2Top: topItems(first2),
    threeDigitTop: topItems(threeDigit),
  }
}

async function getLotteryResults(): Promise<LotteryResult[]> {
  const configError = getSupabaseConfigError()
  if (configError) return []

  const { data, error } = await supabaseAdmin
    .from('lottery_results')
    .select('draw_date, first, last2, last3f, last3b, near1, second, third, fourth, fifth, pdf_url, youtube_url')
    .order('draw_date', { ascending: false })
    .limit(500)

  if (error || !data) return []
  return data as LotteryResult[]
}

function buildWeekdayBuckets(results: LotteryResult[]): WeekdayBucket[] {
  return WEEKDAYS.map((weekday) => {
    const draws = results.filter((result) => getWeekdayKey(result.draw_date) === weekday.key)
    const frequency = buildFrequency(draws)

    return {
      ...weekday,
      draws,
      ...frequency,
    }
  })
}

function FrequencyPills({ items }: { items: FrequencyItem[] }) {
  if (items.length === 0) {
    return <p className="text-[14px] text-slate-400">ยังไม่มีข้อมูล</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.number}
          href={`/stat/${item.number}`}
          className="min-h-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[14px] font-semibold text-slate-800 hover:border-amber-200 hover:bg-amber-50"
        >
          {item.number} <span className="font-normal text-slate-500">({item.count})</span>
        </Link>
      ))}
    </div>
  )
}

function WeekdayCard({ bucket }: { bucket: WeekdayBucket }) {
  const latestDraws = bucket.draws.slice(0, 3)

  return (
    <article id={bucket.shortLabel} className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm scroll-mt-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[14px] font-semibold text-amber-700">สถิติตามวัน</p>
          <h2 className="text-[26px] font-bold text-slate-950">{bucket.label}</h2>
        </div>
        <div className="rounded-2xl bg-slate-950 px-3 py-2 text-center text-white">
          <p className="text-[22px] font-bold leading-none">{bucket.draws.length}</p>
          <p className="mt-1 text-[12px] text-slate-300">งวด</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <section>
          <h3 className="mb-2 text-[15px] font-bold text-slate-700">เลขท้าย 2 ตัวที่เจอบ่อย</h3>
          <FrequencyPills items={bucket.last2Top} />
        </section>

        <section>
          <h3 className="mb-2 text-[15px] font-bold text-slate-700">ท้ายรางวัลที่ 1 แบบ 2 ตัว</h3>
          <FrequencyPills items={bucket.first2Top} />
        </section>

        <section>
          <h3 className="mb-2 text-[15px] font-bold text-slate-700">เลข 3 ตัว หน้า/ท้ายที่เจอบ่อย</h3>
          <FrequencyPills items={bucket.threeDigitTop} />
        </section>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <h3 className="mb-2 text-[15px] font-bold text-slate-700">ตัวอย่างงวดล่าสุดของ{bucket.shortLabel}</h3>
        {latestDraws.length > 0 ? (
          <ul className="space-y-2 text-[14px] text-slate-600">
            {latestDraws.map((draw) => (
              <li key={draw.draw_date} className="flex items-center justify-between gap-3">
                <Link href={`/history/${draw.draw_date}`} className="min-h-0 font-semibold text-slate-800 hover:text-amber-700">
                  {formatThaiDateShort(draw.draw_date)}
                </Link>
                <span>ท้าย 2 ตัว {draw.last2 || '-'}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-slate-400">ยังไม่มีข้อมูลงวดของวันนี้</p>
        )}
      </div>
    </article>
  )
}

export default async function WeekdayStatsPage() {
  const results = await getLotteryResults()
  const buckets = buildWeekdayBuckets(results)
  const totalDraws = results.length
  const coverageFrom = results.at(-1)?.draw_date
  const coverageTo = results[0]?.draw_date

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-10 pt-5 sm:px-6">
      <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <Link href="/" className="mb-5 inline-flex min-h-0 items-center text-[15px] font-semibold text-amber-700 hover:text-amber-800">
          ← กลับหน้าแรก
        </Link>

        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[14px] font-semibold text-emerald-700">ดูแพทเทิร์นตามวันแบบเดียวกับเว็บสถิติใหญ่ ๆ</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight text-slate-950 sm:text-[42px]">
              สถิติหวยออกตามวัน จันทร์-อาทิตย์
            </h1>
            <p className="mt-3 max-w-3xl text-[17px] leading-8 text-slate-600">
              เทียบให้เห็นง่าย ๆ ว่าวันจันทร์ อังคาร พุธ พฤหัส ศุกร์ เสาร์ อาทิตย์ ในข้อมูลย้อนหลังมีเลขท้าย 2 ตัวและเลข 3 ตัวอะไรออกบ่อยบ้าง
            </p>
          </div>

          <div className="rounded-3xl bg-slate-950 px-5 py-4 text-white">
            <p className="text-[13px] text-slate-300">จำนวนงวดที่ใช้คำนวณ</p>
            <p className="text-[34px] font-bold leading-tight">{totalDraws}</p>
            <p className="text-[13px] text-slate-300">งวดล่าสุด {coverageTo ? formatThaiDateShort(coverageTo) : '-'}</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-[14px] leading-6 text-amber-900">
          ใช้สำหรับดูข้อมูลย้อนหลังและตีความเอง: เลขที่เจอบ่อยในอดีตไม่ได้รับประกันว่าจะออกในงวดถัดไป
          {coverageFrom && coverageTo ? ` ช่วงข้อมูล ${formatThaiDateShort(coverageFrom)} - ${formatThaiDateShort(coverageTo)}` : ''}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {buckets.map((bucket) => (
          <a
            key={bucket.key}
            href={`#${bucket.shortLabel}`}
            className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[14px] font-semibold text-slate-700 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800"
          >
            {bucket.shortLabel}
          </a>
        ))}
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        {buckets.map((bucket) => (
          <WeekdayCard key={bucket.key} bucket={bucket} />
        ))}
      </section>
    </main>
  )
}
