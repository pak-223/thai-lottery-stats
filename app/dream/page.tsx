export const dynamic = 'force-dynamic'

import DreamForm from '@/components/DreamForm'

export default function DreamPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-5 px-4 pt-6">
      <header className="text-center">
        <p className="text-[14px] font-medium text-purple-600">ทำนายฝัน</p>
        <h1 className="text-[28px] font-bold text-gray-900">ฝันแล้วได้เลขอะไร</h1>
        <p className="mt-1 text-[15px] text-gray-500">
          ลองพิมพ์ความฝัน แล้วให้ระบบค้นตำราหรือวิเคราะห์ด้วย AI ช่วยแนะนำเลข
        </p>
      </header>

      <section className="rounded-2xl border border-purple-200 bg-white p-4 shadow-sm">
        <DreamForm />
      </section>
    </main>
  )
}
