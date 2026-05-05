'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'

type PrizeMatch = {
  prize_type: string
  label: string
  matched_number: string
  amount_text: string
}

type CheckResponse = {
  input: string
  draw_date: string
  is_winner: boolean
  matches: PrizeMatch[]
}

function formatThaiDate(dateStr: string): string {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  const buddhistYear = date.getFullYear() + 543
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ]
  return `${date.getDate()} ${months[date.getMonth()]} ${buddhistYear}`
}

export default function LotteryCheckForm() {
  const [number, setNumber] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CheckResponse | null>(null)

  function handleChange(value: string) {
    setNumber(value.replace(/\D/g, '').slice(0, 6))
    setError('')
    setResult(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const ticketNumber = number.trim()

    if (!/^\d{6}$/.test(ticketNumber)) {
      setError('กรุณาใส่เลขบนสลากให้ครบ 6 หลัก')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch(`/api/check?number=${ticketNumber}`)
      const data = await res.json()

      if (!res.ok) {
        setError(data?.error === 'Lottery result not found' ? 'ยังไม่พบผลงวดล่าสุดในระบบ' : 'ตรวจผลไม่สำเร็จ กรุณาลองใหม่')
        return
      }

      setResult(data as CheckResponse)
    } catch {
      setError('เชื่อมต่อระบบตรวจผลไม่ได้ กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <label htmlFor="ticket-number" className="block text-[15px] font-bold text-slate-800">
          ใส่เลขบนสลาก 6 หลัก
        </label>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            id="ticket-number"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={number}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="เช่น 536077"
            className="min-h-[58px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-center text-[28px] font-bold tracking-[0.2em] text-slate-950 outline-none transition placeholder:text-[18px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-[58px] rounded-2xl bg-slate-950 px-6 text-[18px] font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'กำลังตรวจ...' : 'ตรวจผล'}
          </button>
        </div>
        {error && <p className="mt-3 text-[15px] font-medium text-red-600">{error}</p>}
        <p className="mt-3 text-[13px] leading-6 text-slate-500">
          ระบบจะตรวจเลข 6 หลักกับรางวัลที่ 1, รางวัลที่ 2-5, รางวัลข้างเคียง, เลขหน้า 3 ตัว, เลขท้าย 3 ตัว และเลขท้าย 2 ตัวของงวดล่าสุด
        </p>
      </form>

      {result && (
        <section
          className={`rounded-[28px] border p-5 shadow-sm ${
            result.is_winner
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-slate-200 bg-white'
          }`}
          aria-live="polite"
        >
          <p className="text-[14px] font-semibold text-slate-500">
            งวดวันที่ {formatThaiDate(result.draw_date)}
          </p>

          {result.is_winner ? (
            <div className="mt-2 space-y-4">
              <div>
                <h2 className="text-[28px] font-bold text-emerald-800">ยินดีด้วย คุณถูกรางวัล</h2>
                <p className="mt-1 text-[16px] text-emerald-700">
                  เลข {result.input} ถูกรางวัล {result.matches.length} รายการ
                </p>
              </div>

              <div className="grid gap-3">
                {result.matches.map((match) => (
                  <div key={`${match.prize_type}-${match.matched_number}`} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-100">
                    <p className="text-[18px] font-bold text-slate-950">{match.label}</p>
                    <p className="mt-1 text-[15px] text-slate-600">
                      เลขที่ตรง: <span className="font-bold text-slate-900">{match.matched_number}</span>
                    </p>
                    <p className="mt-1 text-[16px] font-semibold text-emerald-700">
                      รางวัลละ {match.amount_text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-2">
              <h2 className="text-[28px] font-bold text-slate-900">คุณไม่ถูกรางวัลในงวดนี้</h2>
              <p className="mt-1 text-[16px] leading-7 text-slate-600">
                เลข {result.input} ไม่ตรงกับรางวัลของงวดล่าสุดที่ระบบมีข้อมูล
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href={`/stat/${result.input}`} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center text-[15px] font-semibold text-slate-800 hover:bg-slate-50">
              ดูสถิติเลขนี้ย้อนหลัง
            </Link>
            <Link href={`/history/${result.draw_date}`} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center text-[15px] font-semibold text-slate-800 hover:bg-slate-50">
              ดูผลรางวัลงวดนี้
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
