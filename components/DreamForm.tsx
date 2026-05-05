'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import DreamResult from './DreamResult'

interface DreamResponse {
  numbers: string[]
  source: 'dictionary' | 'ai'
  reason: string
}

const POPULAR_KEYWORDS = [
  { label: 'งู', emoji: '🐍' },
  { label: 'ช้าง', emoji: '🐘' },
  { label: 'ทอง', emoji: '✨' },
  { label: 'น้ำ', emoji: '💧' },
  { label: 'ไฟ', emoji: '🔥' },
  { label: 'วัว', emoji: '🐄' },
  { label: 'ปลา', emoji: '🐟' },
  { label: 'เสือ', emoji: '🐯' },
]

export default function DreamForm() {
  const router = useRouter()
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DreamResponse | null>(null)
  const [error, setError] = useState('')
  const resultRef = useRef<HTMLDivElement>(null)

  async function handleSubmit(dreamText: string) {
    const trimmed = dreamText.trim()
    if (!trimmed) {
      setError('กรุณาเล่าความฝันก่อนนะคะ')
      return
    }

    setError('')
    setLoading(true)
    setResult(null)

    try {
      const res = await fetch('/api/dream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error((data as { error?: string }).error ?? 'เกิดข้อผิดพลาด')
      }

      const data = (await res.json()) as DreamResponse
      setResult(data)

      // Scroll to result
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  function handleKeywordClick(keyword: string) {
    setText(keyword)
    handleSubmit(keyword)
  }

  async function handleShare() {
    if (!result) return
    const shareText = `ฝันแล้วได้เลข: ${result.numbers.join(', ')} จากสถิติหวยไทย`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ทำนายฝัน', text: shareText, url: window.location.href })
      } catch {
        // user cancelled — ignore
      }
    } else {
      await navigator.clipboard.writeText(shareText)
      alert('คัดลอกผลแล้ว!')
    }
  }

  return (
    <div className="space-y-6">
      {/* Textarea */}
      <div className="space-y-3">
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setError('')
          }}
          placeholder="เล่าความฝันของคุณที่นี่... เช่น ฝันเห็นงูใหญ่สีเขียว หรือ ฝันเห็นช้างสีขาว"
          rows={5}
          className="
            w-full rounded-2xl border-2 border-purple-200 bg-white/90
            px-5 py-4 text-[17px] text-gray-800
            placeholder:text-gray-400
            focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100
            resize-none transition-all
            shadow-inner
          "
        />
        {error && (
          <p className="text-red-500 text-[15px] px-1">{error}</p>
        )}
      </div>

      {/* Submit Button */}
      <button
        onClick={() => handleSubmit(text)}
        disabled={loading}
        className="
          w-full rounded-2xl py-4
          bg-gradient-to-r from-purple-600 to-purple-800
          text-[20px] font-bold text-white
          shadow-lg shadow-purple-300
          hover:from-purple-700 hover:to-purple-900
          active:scale-[0.98]
          disabled:opacity-60 disabled:cursor-not-allowed
          transition-all duration-200
          flex items-center justify-center gap-3
        "
      >
        {loading ? (
          <>
            <span className="animate-spin text-[22px]">🔮</span>
            <span>กำลังดูดวง...</span>
          </>
        ) : (
          <>
            <span>🔮</span>
            <span>ดูเลขมงคล</span>
          </>
        )}
      </button>

      {/* Popular keywords */}
      <div>
        <p className="text-[15px] text-gray-500 mb-3 font-medium">ตัวอย่างคำค้นยอดนิยม</p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_KEYWORDS.map(({ label, emoji }) => (
            <button
              key={label}
              onClick={() => handleKeywordClick(label)}
              disabled={loading}
              className="
                rounded-full border-2 border-purple-200 bg-white
                px-4 py-2 text-[16px] font-medium text-purple-700
                hover:bg-purple-50 hover:border-purple-400
                active:scale-95
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-150
                shadow-sm
              "
            >
              {emoji} {label}
            </button>
          ))}
        </div>
      </div>

      {/* Result */}
      {result && (
        <div ref={resultRef} className="space-y-4 pt-2">
          <DreamResult
            numbers={result.numbers}
            source={result.source}
            reason={result.reason}
          />

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleShare}
              className="
                flex-1 rounded-2xl border-2 border-amber-400 bg-amber-50
                py-3 text-[16px] font-semibold text-amber-700
                hover:bg-amber-100 active:scale-95
                transition-all flex items-center justify-center gap-2
              "
            >
              <span>📤</span>
              <span>แชร์ผล</span>
            </button>
            <button
              onClick={() => {
                const first = result.numbers[0]
                if (first) router.push(`/stat/${first}`)
              }}
              className="
                flex-1 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600
                py-3 text-[16px] font-semibold text-white
                hover:from-amber-600 hover:to-amber-700 active:scale-95
                shadow-md shadow-amber-200
                transition-all flex items-center justify-center gap-2
              "
            >
              <span>📊</span>
              <span>ลองเลขนี้</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
