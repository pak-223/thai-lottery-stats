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

const coreActions = [
  {
    title: 'ตรวจลอตเตอรี่',
    description: 'ใส่เลข 6 หลัก แล้วบอกทันทีว่าถูกหรือไม่ถูก',
    href: '/check',
  },
  {
    title: 'ผลย้อนหลัง',
    description: 'ดูผลสลากแยกตามงวด',
    href: '/history',
  },
  {
    title: 'สถิติตามวัน',
    description: 'ดูว่าวันจันทร์/อังคาร/พุธ เคยออกเลขอะไรบ้าง',
    href: '/stats/weekday',
  },
]

export default async function HomePage() {
  const latestResult = await getLatestResult()
  const drawDate = latestResult?.draw_date
  const latestDate = formatThaiDate(drawDate)

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-10 pt-5 sm:px-6 lg:max-w-5xl">
      <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-8">
          <div className="space-y-5">
            <div className="inline-flex min-h-0 items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[13px] font-semibold text-emerald-700">
              อ้างอิงข้อมูลจากสำนักงานสลากฯ (GLO)
            </div>

            <div className="space-y-3">
              <h1 className="text-[30px] font-bold leading-tight text-slate-950 sm:text-[38px]">
                ตรวจลอตเตอรี่และดูสถิติหวยไทยย้อนหลัง
              </h1>
              <p className="max-w-xl text-[16px] leading-7 text-slate-600 sm:text-[18px]">
                ตรวจเลข 6 หลักว่าถูกรางวัลไหม หรือใส่เลขที่สนใจเพื่อดูประวัติการออกย้อนหลังแบบอ่านง่าย
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <Link href="/check" className="rounded-2xl bg-slate-950 px-5 py-4 text-center text-[18px] font-bold text-white shadow-sm hover:bg-slate-800">
                ตรวจลอตเตอรี่ 6 หลัก
              </Link>
              <Link href="/history" className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-[18px] font-bold text-slate-800 shadow-sm hover:bg-slate-50">
                ดูผลล่าสุด
              </Link>
            </div>

            <SearchBox />

            <p className="text-[13px] leading-6 text-slate-500">
              เว็บไซต์นี้ไม่ใช่เว็บไซต์ทางการของ GLO และสถิติย้อนหลังไม่ใช่การทำนายผล โปรดตรวจสอบผลรางวัลกับแหล่งทางการอีกครั้ง
            </p>

            <div className="grid gap-2 sm:grid-cols-3">
              {coreActions.map((action) => (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group min-h-0 items-start justify-start rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:border-amber-200 hover:bg-amber-50"
                >
                  <span className="block text-[16px] font-bold text-slate-900 group-hover:text-amber-700">
                    {action.title}
                  </span>
                  <span className="mt-1 block text-[13px] leading-5 text-slate-500">
                    {action.description}
                  </span>
                </Link>
              ))}
            </div>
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

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[14px] font-semibold text-slate-500">งานหลักของผู้ใช้</p>
          <h2 className="mt-1 text-[23px] font-bold text-slate-950">ตรวจผลให้รู้ทันที</h2>
          <p className="mt-2 text-[15px] leading-7 text-slate-600">
            คู่แข่งส่วนใหญ่ให้กรอกเลข 6 หลักแล้วตอบตรง ๆ ว่าถูกหรือไม่ถูก รอบนี้เราปรับให้หน้าตรวจหวยทำงานแบบนั้นแล้ว
          </p>
          <Link href="/check" className="mt-4 flex items-center justify-between rounded-2xl bg-slate-950 px-4 py-4 text-white hover:bg-slate-800">
            <span className="font-semibold">ไปตรวจลอตเตอรี่</span>
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[14px] font-semibold text-slate-500">สถิติเชิงลึก</p>
          <h2 className="mt-1 text-[23px] font-bold text-slate-950">สถิติหวยตามวันในสัปดาห์</h2>
          <p className="mt-2 text-[15px] leading-7 text-slate-600">
            ดูว่าวันจันทร์ อังคาร พุธ ถึงอาทิตย์ เคยออกเลขอะไรบ้าง พร้อมเลขท้าย 2 ตัวและเลข 3 ตัวที่ออกบ่อยจากข้อมูลย้อนหลัง
          </p>
          <Link href="/stats/weekday" className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-4 text-slate-800 hover:bg-slate-50">
            <span className="font-semibold">ดูสถิติตามวัน</span>
            <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-[14px] font-semibold text-emerald-700">Trust & source</p>
            <h2 className="mt-1 text-[22px] font-bold text-slate-950">โปร่งใสเรื่องข้อมูลและข้อจำกัด</h2>
          </div>
          <div className="grid gap-3 text-[14px] leading-6 text-slate-600 sm:grid-cols-3">
            <p className="rounded-2xl bg-slate-50 p-3">ข้อมูลผลรางวัลอ้างอิงจากสำนักงานสลากกินแบ่งรัฐบาล (GLO)</p>
            <p className="rounded-2xl bg-slate-50 p-3">สถิติย้อนหลังเป็นข้อมูลให้ผู้ใช้ตีความเอง</p>
            <p className="rounded-2xl bg-slate-50 p-3">เว็บไซต์นี้ไม่ใช่เว็บไซต์ทางการของ GLO และควรตรวจสอบแหล่งทางการอีกครั้ง</p>
          </div>
        </div>
      </section>
    </main>
  )
}
