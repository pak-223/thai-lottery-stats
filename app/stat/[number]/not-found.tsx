import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'ไม่พบเลขนี้ | หวยไทย',
  description: 'ไม่พบข้อมูลสถิติสำหรับเลขที่คุณค้นหา',
}

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl border border-amber-200 shadow-sm px-6 py-8 max-w-sm w-full text-center">
        <p className="text-6xl mb-4">🔍</p>
        <h1 className="text-[22px] font-bold text-gray-800 mb-2">
          ไม่พบเลขนี้
        </h1>
        <p className="text-gray-500 text-[16px] mb-6">
          ไม่พบข้อมูลสถิติสำหรับเลขที่คุณค้นหา กรุณาลองใหม่อีกครั้ง
        </p>
        <Link
          href="/"
          className="inline-block bg-amber-500 hover:bg-amber-600 active:bg-amber-700 transition-colors text-white font-semibold text-[17px] px-8 py-3 rounded-xl"
        >
          กลับหน้าแรก
        </Link>
      </div>
    </div>
  )
}
