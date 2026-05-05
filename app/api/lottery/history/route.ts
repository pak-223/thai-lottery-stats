export const dynamic = 'force-dynamic'

import type { NextRequest } from 'next/server'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { LotteryResult } from '@/types/lottery'

export async function GET(req: NextRequest): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '10', 10)))
  const from = (page - 1) * limit
  const to = from + limit - 1

  const { data, error, count } = await supabaseAdmin
    .from('lottery_results')
    .select('*', { count: 'exact' })
    .order('draw_date', { ascending: false })
    .range(from, to)

  if (error) {
    return Response.json(
      { error: 'Failed to fetch lottery history', detail: error.message },
      { status: 500 }
    )
  }

  return Response.json({
    data: (data ?? []) as LotteryResult[],
    total: count ?? 0,
    page,
  })
}
