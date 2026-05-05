export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase'
import type { LotteryResult } from '@/types/lottery'

interface Props {
  params: Promise<{ date: string }>
}

const PRIZE_INFO = [
  { key: 'first', label: 'รางวัลที่ 1', count: 1, amount: '6,000,000' },
  { key: 'near1', label: 'รางวัลข้างเคียงรางวัลที่ 1', count: 2, amount: '100,000' },
  { key: 'second', label: 'รางวัลที่ 2', count: 5, amount: '200,000' },
  { key: 'third', label: 'รางวัลที่ 3', count: 10, amount: '80,000' },
  { key: 'fourth', label: 'รางวัลที่ 4', count: 50, amount: '40,000' },
  { key: 'fifth', label: 'รางวัลที่ 5', count: 100, amount: '20,000' },
  { key: 'last3f', label: 'เลขหน้า 3 ตัว', count: 2, amount: '4,000' },
  { key: 'last3b', label: 'เลขท้าย 3 ตัว', count: 2, amount: '4,000' },
  { key: 'last2', label: 'เลขท้าย 2 ตัว', count: 1, amount: '2,000' },
] as const

function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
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

async function getResult(date: string): Promise<LotteryResult | null> {
  const { data, error } = await supabaseAdmin
    .from('lottery_results')
    .select('*')
    .eq('draw_date', date)
    .maybeSingle()

  if (error || !data) return null
  return data as LotteryResult
}

async function getAdjacentDates(date: string): Promise<{ prev: string | null; next: string | null }> {
  const [prevRes, nextRes] = await Promise.all([
    supabaseAdmin
      .from('lottery_results')
      .select('draw_date')
      .lt('draw_date', date)
      .order('draw_date', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabaseAdmin
      .from('lottery_results')
      .select('draw_date')
      .gt('draw_date', date)
      .order('draw_date', { ascending: true })
      .limit(1)
      .maybeSingle(),
  ])
  return {
    prev: prevRes.data?.draw_date ?? null,
    next: nextRes.data?.draw_date ?? null,
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params
  if (!isValidDate(date)) return { title: 'ผลหวยย้อนหลัง | หวยไทย' }
  const result = await getResult(date)
  const thaiDate = formatThaiDateFull(date)
  const title = `ผลสลากกินแบ่งรัฐบาล ${thaiDate} | หวยไทย`
  const description = result
    ? `รางวัลที่ 1: ${result.first} เลขท้าย 2 ตัว: ${result.last2} เลขท้าย 3 ตัว: ${result.last3b.join(', ')}`
    : `ผลหวยงวด ${thaiDate}`
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    alternates: { canonical: `/history/${date}` },
  }
}

function NumberGrid({ numbers, cols = 5 }: { numbers: string[]; cols?: number }) {
  const colClass = cols === 5 ? 'grid-cols-5' : cols === 3 ? 'grid-cols-3' : 'grid-cols-2'
  return (
    <div className={`grid ${colClass} gap-1.5`}>
      {numbers.map((n) => (
        <Link
          key={n}
          href={`/stat/${n.length === 6 ? n : n}`}
          className="rounded-xl bg-slate-50 px-2 py-2 text-center text-[14px] font-semibold text-slate-800 hover:bg-amber-50 hover:text-amber-800 transition-colors"
        >
          {n}
        </Link>
      ))}
    </div>
  )
}

function PrizeSection({
  label,
  amount,
  count,
  children,
  highlight = false,
}: {
  label: string
  amount: string
  count: number
  children: React.ReactNode
  highlight?: boolean
}) {
  return (
    <div className={`px-4 py-4 ${highlight ? '' : 'border-t border-slate-100'}`}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className={`font-bold ${highlight ? 'text-[20px] text-slate-950' : 'text-[16px] text-slate-800'}`}>
          {label}
        </h2>
        <span className="shrink-0 text-[13px] text-slate-400">
          {count} รางวัล · ฿{amount}
        </span>
      </div>
      {children}
    </div>
  )
}

export default async function HistoryDetailPage({ params }: Props) {
  const { date } = await params

  if (!isValidDate(date)) notFound()

  const [result, adjacent] = await Promise.all([
    getResult(date),
    getAdjacentDates(date),
  ])

  if (!result) notFound()

  const thaiDate = formatThaiDateFull(result.draw_date)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: `ผลสลากกินแบ่งรัฐบาล ${thaiDate}`,
    datePublished: result.draw_date,
    description: `รางวัลที่ 1: ${result.first}`,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-5 pb-10 sm:px-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/history"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[14px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            ← ย้อนหลัง
          </Link>
          <div className="text-right">
            <p className="text-[12px] font-medium text-amber-700">ผลสลากกินแบ่งรัฐบาล</p>
            <h1 className="text-[20px] font-bold text-slate-950">{thaiDate}</h1>
          </div>
        </header>

        {/* Main prize card */}
        <section className="overflow-hidden rounded-[26px] border border-amber-200 bg-white shadow-sm">
          <PrizeSection label="รางวัลที่ 1" amount="6,000,000" count={1} highlight>
            <div className="text-center py-3">
              <Link
                href={`/stat/${result.first}`}
                className="inline-block text-[56px] font-bold tracking-[0.22em] text-slate-950 hover:text-amber-700 transition-colors sm:text-[68px]"
              >
                {result.first || '-'}
              </Link>
            </div>
          </PrizeSection>

          {result.near1.length > 0 && (
            <PrizeSection label="รางวัลข้างเคียงรางวัลที่ 1" amount="100,000" count={2}>
              <NumberGrid numbers={result.near1} cols={2} />
            </PrizeSection>
          )}

          {result.second.length > 0 && (
            <PrizeSection label="รางวัลที่ 2" amount="200,000" count={5}>
              <NumberGrid numbers={result.second} cols={3} />
            </PrizeSection>
          )}

          {result.third.length > 0 && (
            <PrizeSection label="รางวัลที่ 3" amount="80,000" count={10}>
              <NumberGrid numbers={result.third} cols={5} />
            </PrizeSection>
          )}

          {result.fourth.length > 0 && (
            <PrizeSection label="รางวัลที่ 4" amount="40,000" count={50}>
              <NumberGrid numbers={result.fourth} cols={5} />
            </PrizeSection>
          )}

          {result.fifth.length > 0 && (
            <PrizeSection label="รางวัลที่ 5" amount="20,000" count={100}>
              <NumberGrid numbers={result.fifth} cols={5} />
            </PrizeSection>
          )}

          <div className="grid grid-cols-2 gap-0 border-t border-slate-100">
            {result.last3f.length > 0 && (
              <div className="border-r border-slate-100 px-4 py-4">
                <p className="text-[13px] font-semibold text-slate-500 mb-2">
                  เลขหน้า 3 ตัว · 2 รางวัล · ฿4,000
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.last3f.map((n) => (
                    <Link key={n} href={`/stat/${n}`} className="rounded-xl bg-slate-50 px-3 py-2 text-[18px] font-bold text-slate-900 hover:bg-amber-50 hover:text-amber-800">
                      {n}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {result.last3b.length > 0 && (
              <div className="px-4 py-4">
                <p className="text-[13px] font-semibold text-slate-500 mb-2">
                  เลขท้าย 3 ตัว · 2 รางวัล · ฿4,000
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.last3b.map((n) => (
                    <Link key={n} href={`/stat/${n}`} className="rounded-xl bg-slate-50 px-3 py-2 text-[18px] font-bold text-slate-900 hover:bg-amber-50 hover:text-amber-800">
                      {n}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-4 text-center">
            <p className="text-[13px] font-semibold text-slate-500 mb-2">เลขท้าย 2 ตัว · 1 รางวัล · ฿2,000</p>
            <Link
              href={`/stat/${result.last2}`}
              className="inline-block text-[44px] font-bold tracking-[0.18em] text-slate-950 hover:text-amber-700 transition-colors"
            >
              {result.last2 || '-'}
            </Link>
          </div>
        </section>

        {/* Official links */}
        {(result.pdf_url || result.youtube_url) && (
          <section className="flex flex-wrap gap-3">
            {result.pdf_url && (
              <a
                href={result.pdf_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
              >
                ไฟล์ประกาศผล (PDF)
              </a>
            )}
            {result.youtube_url && (
              <a
                href={result.youtube_url}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
              >
                วิดีโอประกาศผล (YouTube)
              </a>
            )}
          </section>
        )}

        {/* Navigation between draws */}
        <nav className="flex items-center justify-between gap-3" aria-label="งวดก่อนหน้า/ถัดไป">
          {adjacent.prev ? (
            <Link
              href={`/history/${adjacent.prev}`}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              ← งวดก่อนหน้า
            </Link>
          ) : (
            <span />
          )}
          {adjacent.next ? (
            <Link
              href={`/history/${adjacent.next}`}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              งวดถัดไป →
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <p className="text-center text-[13px] text-slate-400">
          อ้างอิงข้อมูลจากสำนักงานสลากกินแบ่งรัฐบาล (GLO) โปรดตรวจสอบกับแหล่งทางการอีกครั้ง
        </p>
      </main>
    </>
  )
}
