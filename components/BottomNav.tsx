'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/check', label: 'ตรวจหวย', icon: '🎫' },
  { href: '/', label: 'ค้นเลข', icon: '🔎' },
  { href: '/history', label: 'ผลย้อนหลัง', icon: '📅' },
  { href: '/dream', label: 'ทำนายฝัน', icon: '💭' },
]

function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/' || pathname.startsWith('/stat/')
  return pathname === href || pathname.startsWith(href + '/')
}

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-12px_30px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 pb-[env(safe-area-inset-bottom)]">
        {navItems.map((item) => {
          const active = isActive(item.href, pathname)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 transition ${
                active
                  ? 'text-amber-700'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <span className="text-[20px]" aria-hidden>{item.icon}</span>
              <span className="text-[12px] font-semibold">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
