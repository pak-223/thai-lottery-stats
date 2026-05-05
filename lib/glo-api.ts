const RESULT_URL = 'https://www.glo.or.th/api/checking/getLotteryResult'
const LATEST_URL = 'https://www.glo.or.th/api/lottery/getLatestLottery'

export async function fetchLatestLottery() {
  const res = await fetch(LATEST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    next: { revalidate: 300 },
  })
  const data = await res.json()
  return data.response ?? null
}

export async function fetchLotteryByDate(date: string, month: string, year: string) {
  const res = await fetch(RESULT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, month, year }),
  })
  const data = await res.json()
  return data.response?.result ?? null
}

// หวยอาจเลื่อนได้ 1-3 วัน กรณีวันหยุดราชการ
export async function fetchWithHolidayFallback(baseDate: Date, maxShift = 3) {
  for (let shift = 0; shift <= maxShift; shift++) {
    const d = new Date(baseDate)
    d.setDate(d.getDate() + shift)
    const result = await fetchLotteryByDate(
      String(d.getDate()).padStart(2, '0'),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getFullYear())
    )
    if (result) return result
  }
  return null
}

export function extractNumbers(raw: Record<string, { number: { value: string }[] }>, key: string) {
  return (raw[key]?.number ?? []).map((n) => n.value)
}
