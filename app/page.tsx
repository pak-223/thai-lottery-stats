import Link from 'next/link'
import type { LotteryResult } from '@/types/lottery'
import SearchBox from '@/components/SearchBox'

export const dynamic = 'force-dynamic'

async function getLatestResult(): Promise<LotteryResult | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'}/api/lottery/latest`,
      { next: { revalidate: 3600 } },
    )
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

function formatThaiDate(dateStr?: string): string {
  if (!dateStr) return 'งวดล่าสุด'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr

  const buddhistYear = date.getFullYear() + 543
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ]
  return `${date.getDate()} ${months[date.getMonth()]} ${buddhistYear}`
}

export default async function HomePage() {
  const latestResult = await getLatestResult()
  const drawDate = latestResult?.draw_date
  const latestDate = formatThaiDate(drawDate)

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-10 pt-5 sm:px-6 lg:max-w-5xl">
      <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-8">
          <div className="space-y-4">
            <h1 className="text-[30px] font-bold leading-tight text-slate-950 sm:text-[38px]">
              ตรวจลอตเตอรี่และดูสถิติหวยไทยย้อนหลัง
            </h1>
            <p className="max-w-xl text-[16px] leading-7 text-slate-600 sm:text-[18px]">
              ใส่เลขที่สนใจ 2, 3 หรือ 6 หลัก เพื่อดูว่าออกกี่ครั้ง ออกวันไหนบ้าง หรือตรวจว่าสลากถูกรางวัลไหม
            </p>
            <SearchBox />
            <p className="text-[14px] text-slate-500">
              ต้องการตรวจสลาก 6 หลักโดยตรง?{' '}
              <Link href="/check" className="font-medium text-amber-700 hover:underline">
                ไปที่หน้าตรวจหวย →
              </Link>
            </p>
          </div>

          <aside className="rounded-3xl border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-amber-700">
                  ผลสลากล่าสุด
                </p>
                <p className="text-[16px] font-semibold text-slate-900">{latestDate}</p>
              </div>
              <Link
                href={drawDate ? `/history/${drawDate}` : '/history'}
                className="min-h-0 rounded-full border border-amber-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-amber-700 hover:bg-amber-50"
              >
                ดูทั้งหมด
              </Link>
            </div>
            {latestResult ? (
              <div className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-100">
                <p className="text-[14px] text-slate-500">รางวัลที่ 1</p>
                <p className="mt-1 text-[44px] font-bold tracking-[0.18em] text-slate-950 sm:text-[52px]">
                  {latestResult.first}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-[12px] text-slate-500">2 ตัวล่าง</p>
                    <p className="text-[22px] font-bold text-slate-900">{latestResult.last2}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-[12px] text-slate-500">3 ตัวหน้า</p>
                    <p className="text-[18px] font-bold text-slate-900">{latestResult.last3f.join(', ') || '-'}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-[12px] text-slate-500">3 ตัวท้าย</p>
                    <p className="text-[18px] font-bold text-slate-900">{latestResult.last3b.join(', ') || '-'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white px-4 py-8 text-center text-[15px] text-slate-400 shadow-sm ring-1 ring-slate-100">
                ไม่สามารถโหลดผลหวยล่าสุดได้ในตอนนี้
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  )
}
