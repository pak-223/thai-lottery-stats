import Link from 'next/link'
import LotteryCheckForm from '@/components/LotteryCheckForm'

export const dynamic = 'force-dynamic'

export default function CheckPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-10 pt-5 sm:px-6">
      <header className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="text-[14px] font-semibold text-amber-700">ตรวจลอตเตอรี่</p>
        <h1 className="mt-1 text-[32px] font-bold leading-tight text-slate-950">
          ใส่เลข 6 หลัก แล้วรู้ทันทีว่าถูกรางวัลไหม
        </h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-7 text-slate-600">
          ตรวจเลขบนสลากกับผลงวดล่าสุด ถ้าถูกรางวัล ระบบจะบอกว่าถูกรางวัลประเภทไหนและรางวัลละเท่าไหร่ ถ้าไม่ถูกจะแจ้งชัดเจนว่าไม่ถูกรางวัลในงวดนี้
        </p>
      </header>

      <LotteryCheckForm />

      <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-[22px] font-bold text-slate-950">ตรวจอะไรให้บ้าง</h2>
        <div className="mt-4 grid gap-3 text-[15px] leading-6 text-slate-600 sm:grid-cols-2">
          <p className="rounded-2xl bg-slate-50 p-3">รางวัลที่ 1 และรางวัลข้างเคียงรางวัลที่ 1</p>
          <p className="rounded-2xl bg-slate-50 p-3">รางวัลที่ 2, 3, 4 และ 5 แบบเลข 6 หลักตรง</p>
          <p className="rounded-2xl bg-slate-50 p-3">เลขหน้า 3 ตัว และเลขท้าย 3 ตัว</p>
          <p className="rounded-2xl bg-slate-50 p-3">เลขท้าย 2 ตัว จากเลขท้ายของสลาก</p>
        </div>
      </section>

      <section className="rounded-[26px] bg-amber-50 p-5 text-[15px] leading-7 text-slate-700">
        <p className="font-bold text-slate-900">อยากดูต่อ?</p>
        <p className="mt-1">
          หลังตรวจผลแล้วสามารถกดดูสถิติเลขนั้นย้อนหลัง หรือดูผลรางวัลงวดล่าสุดแบบเต็มได้ทันที
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link href="/history" className="rounded-2xl bg-white px-4 py-3 text-center font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
            ดูผลหวยย้อนหลัง
          </Link>
          <Link href="/" className="rounded-2xl bg-white px-4 py-3 text-center font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
            กลับหน้าแรก
          </Link>
        </div>
      </section>
    </main>
  )
}
