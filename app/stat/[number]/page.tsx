export const dynamic = 'force-dynamic'

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { LotteryStat } from '@/types/lottery'
import FrequencyChart from '@/components/FrequencyChart'
import DrawHistory from '@/components/DrawHistory'

export const revalidate = 3600

// Pre-render 00–99 at build time
export function generateStaticParams() {
  return Array.from({ length: 100 }, (_, i) => ({
    number: String(i).padStart(2, '0'),
  }))
}

type Props = {
  params: Promise<{ number: string }>
}

async function getStat(number: string): Promise<LotteryStat | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/api/stat/${number}`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params
  const stat = await getStat(number)

  const title = `สถิติเลข ${number} | หวยไทย`
  const description = stat
    ? `เลข ${number} ออกทั้งหมด ${stat.total_count} ครั้ง ครั้งล่าสุด ${stat.last_draw_date ? formatThaiDateShort(stat.last_draw_date) : 'ยังไม่มีข้อมูล'}`
    : `สถิติเลข ${number} ในหวยไทย`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
    alternates: {
      canonical: `/stat/${number}`,
    },
  }
}

function getRelatedNumbers(number: string): string[] {
  const len = number.length
  if (len === 2) {
    // For 2-digit: show 3-digit numbers ending or starting with these digits
    const related: string[] = []
    for (let i = 0; i <= 9; i++) {
      related.push(`${i}${number}`) // prefix
      related.push(`${number}${i}`) // suffix
    }
    return [...new Set(related)].filter(n => n !== `0${number}`.slice(0, 3) || true).slice(0, 10)
  }
  if (len === 3) {
    // For 3-digit: show the 2-digit tail and 2-digit front
    const tail2 = number.slice(1)
    const front2 = number.slice(0, 2)
    return [tail2, front2].filter((v, i, arr) => arr.indexOf(v) === i)
  }
  return []
}

export default async function StatPage({ params }: Props) {
  const { number } = await params

  if (!/^\d{2,6}$/.test(number)) notFound()

  const stat = await getStat(number)
  if (!stat) notFound()

  const lastDate = stat.last_draw_date
    ? formatThaiDateShort(stat.last_draw_date)
    : 'ยังไม่มีข้อมูล'

  const isMissing = stat.missing_draws > 5
  const relatedNumbers = getRelatedNumbers(number)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `เลข ${number} ออกกี่ครั้ง?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `เลข ${number} ออกทั้งหมด ${stat.total_count} ครั้ง ครั้งล่าสุด ${lastDate} ค้างมาแล้ว ${stat.missing_draws} งวด`,
        },
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-2xl px-4 py-5 sm:px-6">
          {/* Header */}
          <div className="mb-4 flex items-center gap-3">
            <Link
              href="/"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[14px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              ← หน้าแรก
            </Link>
            <h1 className="text-[22px] font-bold text-slate-950">
              สถิติเลข <span className="text-amber-700">{number}</span>
            </h1>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            {/* Summary card */}
            <div className="bg-white rounded-[26px] border border-amber-200 shadow-sm px-5 py-5">
              <p className="text-slate-500 text-[14px] font-semibold uppercase tracking-wide mb-1">
                ออกแล้วทั้งหมด
              </p>
              <p className="text-[52px] font-bold text-amber-600 leading-none mb-1">
                {stat.total_count}
              </p>
              <p className="text-[16px] text-slate-500 mb-4">ครั้ง ใน {stat.history.length > 0 ? `${new Date(stat.history[stat.history.length - 1].date).getFullYear() + 543}–ปัจจุบัน` : 'ข้อมูลย้อนหลัง'}</p>

              <div className="space-y-2 text-[16px] text-slate-700 border-t border-slate-100 pt-4">
                <div className="flex justify-between">
                  <span>ออกล่าสุด</span>
                  <span className="font-semibold text-slate-900">{lastDate}</span>
                </div>
                <div className="flex justify-between">
                  <span>ค้างมาแล้ว</span>
                  <span className={`font-semibold ${isMissing ? 'text-red-600' : 'text-slate-900'}`}>
                    {stat.missing_draws} งวด
                    {isMissing && (
                      <span className="ml-2 inline-block bg-red-100 text-red-700 text-[12px] font-semibold px-2 py-0.5 rounded-full">
                        นานมาก
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-white rounded-[26px] border border-slate-200 shadow-sm px-4 py-5">
              <h2 className="text-[15px] font-bold text-slate-700 mb-3">
                ความถี่รายปี
              </h2>
              <FrequencyChart history={stat.history} />
            </div>
          </div>

          {/* Related numbers */}
          {relatedNumbers.length > 0 && (
            <div className="mt-4 bg-white rounded-[26px] border border-slate-200 shadow-sm px-5 py-5">
              <h2 className="text-[15px] font-bold text-slate-700 mb-3">
                {number.length === 2 ? 'เลข 3 ตัวที่มีเลข' : 'เลข 2 ตัวที่เกี่ยวข้อง'}
                {' '}
                <span className="text-amber-700">{number}</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {relatedNumbers.map((n) => (
                  <Link
                    key={n}
                    href={`/stat/${n}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[15px] font-semibold text-slate-800 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800 transition-colors"
                  >
                    {n}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Draw history */}
          <div className="mt-4 bg-white rounded-[26px] border border-slate-200 shadow-sm px-5 py-5">
            <h2 className="text-[15px] font-bold text-slate-700 mb-3">
              ประวัติการออก ({stat.history.length} ครั้ง)
            </h2>
            {stat.history.length > 0 ? (
              <DrawHistory dates={stat.history} />
            ) : (
              <p className="text-slate-400 text-[15px]">ยังไม่มีประวัติการออก</p>
            )}
          </div>

          <p className="mt-4 text-center text-[13px] text-slate-400">
            อ้างอิงข้อมูลจากสำนักงานสลากกินแบ่งรัฐบาล (GLO) สถิติย้อนหลังไม่ใช่การทำนายผล
          </p>
        </div>
      </div>
    </>
  )
}
