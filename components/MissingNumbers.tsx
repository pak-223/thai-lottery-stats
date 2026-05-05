import Link from 'next/link'
import type { LotteryStat } from '@/types/lottery'

interface Props {
  stats: LotteryStat[]
}

export default function MissingNumbers({ stats }: Props) {
  if (stats.length === 0) {
    return (
      <p className="px-5 py-6 text-center text-[15px] text-slate-400">ไม่มีข้อมูลเลขค้าง</p>
    )
  }

  return (
    <ul className="divide-y divide-slate-100">
      {stats.map((stat, index) => (
        <li key={stat.number}>
          <Link
            href={`/stat/${stat.number}`}
            className="flex items-center justify-between gap-3 px-5 py-3 text-left transition hover:bg-slate-50"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[13px] font-bold text-slate-500">
                {index + 1}
              </span>
              <span className="text-[26px] font-bold tracking-[0.16em] text-slate-950">
                {stat.number}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-[14px] text-amber-800">
              <span>ค้าง</span>
              <span className="font-bold">{stat.missing_draws}</span>
              <span>งวด</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
