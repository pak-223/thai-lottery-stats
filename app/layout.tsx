import Link from 'next/link'
import type { Metadata } from 'next'
import { Sarabun } from 'next/font/google'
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

const navItems = [
  { href: '/check', label: 'ตรวจหวย', icon: '🎫' },
  { href: '/', label: 'ค้นเลข', icon: '🔎' },
  { href: '/history', label: 'ผลย้อนหลัง', icon: '📅' },
  { href: '/dream', label: 'ทำนายฝัน', icon: '💭' },
]

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="th" className={`${sarabun.variable} h-full`}>
      <body className="min-h-full bg-slate-50 font-[var(--font-sarabun)] text-[18px] text-slate-800 antialiased">
        <div className="min-h-screen pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">{children}</div>

        <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-12px_30px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
          <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pb-[env(safe-area-inset-bottom)]">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-950"
              >
                <span className="text-[20px]" aria-hidden>{item.icon}</span>
                <span className="text-[12px] font-semibold">{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>
      </body>
    </html>
  )
}
