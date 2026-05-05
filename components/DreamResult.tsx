'use client'

import { useRouter } from 'next/navigation'

interface DreamResultProps {
  numbers: string[]
  source: 'dictionary' | 'ai'
  reason: string
}

export default function DreamResult({ numbers, source, reason }: DreamResultProps) {
  const router = useRouter()

  const twoDigit = numbers.filter((n) => n.length === 2)
  const threeDigit = numbers.filter((n) => n.length === 3)

  const sourceLabel =
    source === 'dictionary' ? '📖 จากตำราทำนายฝัน' : '🤖 วิเคราะห์โดย AI'

  return (
    <div className="rounded-2xl border border-purple-200 bg-white/80 backdrop-blur-sm shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-amber-500 px-5 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold text-white">✨ ผลการทำนาย</h2>
          <span className="rounded-full bg-white/20 px-3 py-1 text-[13px] text-white font-medium">
            {sourceLabel}
          </span>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Reason */}
        {reason && (
          <div className="rounded-xl bg-purple-50 border border-purple-100 px-4 py-3">
            <p className="text-[16px] text-purple-800 leading-relaxed italic">
              &ldquo;{reason}&rdquo;
            </p>
          </div>
        )}

        {/* 2-digit numbers */}
        {twoDigit.length > 0 && (
          <div>
            <p className="text-[14px] font-semibold text-gray-500 uppercase tracking-wide mb-2">
              เลข 2 ตัว
            </p>
            <div className="flex flex-wrap gap-3">
              {twoDigit.map((num) => (
                <NumberBadge key={num} number={num} onClick={() => router.push(`/stat/${num}`)} />
              ))}
            </div>
          </div>
        )}

        {/* 3-digit numbers */}
        {threeDigit.length > 0 && (
          <div>
            <p className="text-[14px] font-semibold text-gray-500 uppercase tracking-wide mb-2">
              เลข 3 ตัว
            </p>
            <div className="flex flex-wrap gap-3">
              {threeDigit.map((num) => (
                <NumberBadge key={num} number={num} onClick={() => router.push(`/stat/${num}`)} />
              ))}
            </div>
          </div>
        )}

        {/* fallback if no categorised numbers */}
        {twoDigit.length === 0 && threeDigit.length === 0 && numbers.length > 0 && (
          <div>
            <p className="text-[14px] font-semibold text-gray-500 mb-2">เลขมงคล</p>
            <div className="flex flex-wrap gap-3">
              {numbers.map((num) => (
                <NumberBadge key={num} number={num} onClick={() => router.push(`/stat/${num}`)} />
              ))}
            </div>
          </div>
        )}

        <p className="text-[13px] text-gray-400 text-center">
          กดเลขเพื่อดูสถิติย้อนหลัง
        </p>
      </div>
    </div>
  )
}

function NumberBadge({ number, onClick }: { number: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="
        group relative rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800
        px-5 py-3 text-[24px] font-bold text-white tracking-wider
        shadow-md shadow-purple-300
        hover:from-amber-500 hover:to-amber-600 hover:shadow-amber-300
        active:scale-95
        transition-all duration-200
      "
    >
      {number}
      <span className="absolute -bottom-1 -right-1 text-[11px] bg-amber-400 text-white rounded-full px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity font-normal whitespace-nowrap">
        ดูสถิติ
      </span>
    </button>
  )
}
