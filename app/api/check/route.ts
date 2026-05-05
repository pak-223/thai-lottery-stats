export const dynamic = 'force-dynamic'

import type { NextRequest } from 'next/server'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { LotteryResult } from '@/types/lottery'

interface PrizeMatch {
  prize_type: string
  label: string
  matched_number: string
  amount_text: string
}

interface CheckResponse {
  input: string
  draw_date: string
  result: LotteryResult
  is_winner: boolean
  matches: PrizeMatch[]
}

function buildPrizeMatches(ticketNumber: string, result: LotteryResult): PrizeMatch[] {
  const matches: PrizeMatch[] = []
  const first3 = ticketNumber.slice(0, 3)
  const last3 = ticketNumber.slice(-3)
  const last2 = ticketNumber.slice(-2)

  if (ticketNumber === result.first) {
    matches.push({ prize_type: 'first', label: 'รางวัลที่ 1', matched_number: result.first, amount_text: '6,000,000 บาท' })
  }

  if (result.near1.includes(ticketNumber)) {
    matches.push({ prize_type: 'near1', label: 'รางวัลข้างเคียงรางวัลที่ 1', matched_number: ticketNumber, amount_text: '100,000 บาท' })
  }

  const exactPrizeGroups: Array<{ prize_type: string; label: string; amount_text: string; numbers: string[] }> = [
    { prize_type: 'second', label: 'รางวัลที่ 2', amount_text: '200,000 บาท', numbers: result.second },
    { prize_type: 'third', label: 'รางวัลที่ 3', amount_text: '80,000 บาท', numbers: result.third },
    { prize_type: 'fourth', label: 'รางวัลที่ 4', amount_text: '40,000 บาท', numbers: result.fourth },
    { prize_type: 'fifth', label: 'รางวัลที่ 5', amount_text: '20,000 บาท', numbers: result.fifth },
  ]

  for (const group of exactPrizeGroups) {
    if (group.numbers.includes(ticketNumber)) {
      matches.push({ prize_type: group.prize_type, label: group.label, matched_number: ticketNumber, amount_text: group.amount_text })
    }
  }

  if (result.last3f.includes(first3)) {
    matches.push({ prize_type: 'last3f', label: 'เลขหน้า 3 ตัว', matched_number: first3, amount_text: '4,000 บาท' })
  }

  if (result.last3b.includes(last3)) {
    matches.push({ prize_type: 'last3b', label: 'เลขท้าย 3 ตัว', matched_number: last3, amount_text: '4,000 บาท' })
  }

  if (last2 === result.last2) {
    matches.push({ prize_type: 'last2', label: 'เลขท้าย 2 ตัว', matched_number: last2, amount_text: '2,000 บาท' })
  }

  return matches
}

async function getDraw(date: string | null): Promise<LotteryResult | null> {
  const query = supabaseAdmin.from('lottery_results').select('*')

  if (date) {
    const { data, error } = await query.eq('draw_date', date).maybeSingle()
    if (error || !data) return null
    return data as LotteryResult
  }

  const { data, error } = await query.order('draw_date', { ascending: false }).limit(1).maybeSingle()
  if (error || !data) return null
  return data as LotteryResult
}

export async function GET(req: NextRequest): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  const { searchParams } = new URL(req.url)
  const number = (searchParams.get('number') ?? '').replace(/\D/g, '')
  const date = searchParams.get('date')

  if (!/^\d{6}$/.test(number)) {
    return Response.json({ error: 'Ticket number must be exactly 6 digits' }, { status: 400 })
  }

  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Response.json({ error: 'Date must be YYYY-MM-DD' }, { status: 400 })
  }

  const result = await getDraw(date)
  if (!result) {
    return Response.json({ error: 'Lottery result not found' }, { status: 404 })
  }

  const matches = buildPrizeMatches(number, result)

  return Response.json({
    input: number,
    draw_date: result.draw_date,
    result,
    is_winner: matches.length > 0,
    matches,
  } satisfies CheckResponse)
}
