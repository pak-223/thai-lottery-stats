'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

export default function SearchBox() {
  const router = useRouter()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, '')
    setValue(raw)
    setError('')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const num = value.trim()
    if (!num) {
      setError('กรุณาใส่ตัวเลขก่อนค้นหา')
      return
    }
    if (![2, 3, 6].includes(num.length)) {
      setError('ใส่เลข 2, 3 หรือ 6 หลักเท่านั้น')
      return
    }

    router.push(`/stat/${num}`)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm ring-1 ring-slate-100">
      <label htmlFor="lottery-number-search" className="mb-2 block text-[14px] font-semibold text-slate-700">
        ค้นเลขย้อนหลัง
      </label>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <input
          id="lottery-number-search"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={value}
          onChange={handleChange}
          placeholder="ใส่เลข 2, 3 หรือ 6 หลัก"
          aria-describedby={error ? 'lottery-number-search-error' : 'lottery-number-search-help'}
          className="min-h-[54px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-[20px] font-semibold tracking-wider text-slate-950 placeholder:text-[16px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-100"
        />
        <button
          type="submit"
          className="min-h-[54px] rounded-2xl bg-slate-950 px-6 text-[18px] font-bold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.99]"
        >
          ค้นเลข
        </button>
      </div>
      {error ? (
        <p id="lottery-number-search-error" className="mt-2 text-[14px] font-medium text-red-600">
          {error}
        </p>
      ) : (
        <p id="lottery-number-search-help" className="mt-2 text-[13px] text-slate-500">
          เช่น 16, 123 หรือ 536077 — ใช้ดูประวัติและสถิติย้อนหลัง
        </p>
      )}
    </form>
  )
}
