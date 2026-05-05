import type { Metadata } from 'next'
import { Sarabun } from 'next/font/google'
import BottomNav from '@/components/BottomNav'
import './globals.css'

const sarabun = Sarabun({
  variable: '--font-sarabun',
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'สถิติหวยไทย ตรวจหวยย้อนหลัง และค้นเลขจากข้อมูล GLO',
  description:
    'ตรวจผลสลากล่าสุด ค้นสถิติเลข 2 ตัว 3 ตัว 6 ตัว ดูเลขค้างและผลย้อนหลัง จากข้อมูลสำนักงานสลากกินแบ่งรัฐบาล',
  keywords: ['ตรวจหวย', 'ผลสลาก', 'สถิติหวย', 'ผลหวยย้อนหลัง', 'GLO'],
  openGraph: {
    title: 'สถิติหวยไทย ตรวจหวยย้อนหลัง และค้นเลขจากข้อมูล GLO',
    description: 'ตรวจผลสลากล่าสุดและดูสถิติหวยไทยย้อนหลังจากข้อมูลอ้างอิง GLO',
    locale: 'th_TH',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="th" className={`${sarabun.variable} h-full`}>
      <body className="min-h-full bg-slate-50 font-[var(--font-sarabun)] text-[18px] text-slate-800 antialiased">
        <div className="min-h-screen pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">{children}</div>
        <BottomNav />
      </body>
    </html>
  )
}
