export const dynamic = 'force-dynamic'

import type { NextRequest } from 'next/server'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { LotteryStat, LotteryResult } from '@/types/lottery'

interface SearchResult {
  stats: LotteryStat | null
  recent_draws: string[]
}

function historyDates(stat: LotteryStat | null): string[] {
  return stat?.history?.slice(0, 10).map((entry) => entry.date).filter(Boolean) ?? []
}

export async function GET(req: NextRequest): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') ?? searchParams.get('query') ?? ''

  if (!/^\d+$/.test(q)) {
    return Response.json({ error: 'Query must be numeric' }, { status: 400 })
  }

  if (q.length === 2) {
    // 2-digit: look up in lottery_stats
    const { data: statData, error: statError } = await supabaseAdmin
      .from('lottery_stats')
      .select('*')
      .eq('number', q)
      .eq('type', '2digit')
      .single()

    if (statError && statError.code !== 'PGRST116') {
      return Response.json(
        { error: 'Failed to search', detail: statError.message },
        { status: 500 }
      )
    }

    const stat = statData as LotteryStat | null
    const recent = historyDates(stat)

    return Response.json({ stats: stat, recent_draws: recent } as SearchResult)
  }

  if (q.length === 3) {
    // 3-digit: look up in lottery_stats
    const { data: statData, error: statError } = await supabaseAdmin
      .from('lottery_stats')
      .select('*')
      .eq('number', q)
      .eq('type', '3digit')
      .single()

    if (statError && statError.code !== 'PGRST116') {
      return Response.json(
        { error: 'Failed to search', detail: statError.message },
        { status: 500 }
      )
    }

    const stat = statData as LotteryStat | null
    const recent = historyDates(stat)

    return Response.json({ stats: stat, recent_draws: recent } as SearchResult)
  }

  if (q.length === 6) {
    // 6-digit: search lottery_results where first = q
    const { data: statData, error: statError } = await supabaseAdmin
      .from('lottery_stats')
      .select('*')
      .eq('number', q)
      .eq('type', '6digit')
      .single()

    if (statError && statError.code !== 'PGRST116') {
      return Response.json(
        { error: 'Failed to search stats', detail: statError.message },
        { status: 500 }
      )
    }

    const { data: resultsData, error: resultsError } = await supabaseAdmin
      .from('lottery_results')
      .select('draw_date')
      .eq('first', q)
      .order('draw_date', { ascending: false })
      .limit(20)

    if (resultsError) {
      return Response.json(
        { error: 'Failed to search results', detail: resultsError.message },
        { status: 500 }
      )
    }

    const recent = ((resultsData ?? []) as Pick<LotteryResult, 'draw_date'>[]).map(
      (r) => r.draw_date
    )

    return Response.json({
      stats: (statData as LotteryStat | null),
      recent_draws: recent,
    } as SearchResult)
  }

  return Response.json(
    { error: 'Query must be 2, 3, or 6 digits' },
    { status: 400 }
  )
}
