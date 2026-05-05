'use client'

import { useRouter } from 'next/navigation'

interface BackButtonProps {
  fallbackHref?: string
  label?: string
}

export default function BackButton({ fallbackHref = '/', label = '← กลับ' }: BackButtonProps) {
  const router = useRouter()

  function handleClick() {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push(fallbackHref)
    }
  }

  return (
    <button
      onClick={handleClick}
      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[14px] font-semibold text-slate-700 hover:bg-slate-50"
    >
      {label}
    </button>
  )
}
