export const dynamic = 'force-dynamic'

import type { NextRequest } from 'next/server'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { LotteryStat } from '@/types/lottery'

type NumberType = LotteryStat['type']

const VALID_TYPES: NumberType[] = ['2digit', '3digit', '6digit']

export async function GET(req: NextRequest): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  const { searchParams } = new URL(req.url)
  const rawType = searchParams.get('type') ?? '2digit'

  if (!VALID_TYPES.includes(rawType as NumberType)) {
    return Response.json(
      { error: `Invalid type. Must be one of: ${VALID_TYPES.join(', ')}` },
      { status: 400 }
    )
  }

  const type = rawType as NumberType

  const { data, error } = await supabaseAdmin
    .from('lottery_stats')
    .select('*')
    .eq('type', type)
    .order('missing_draws', { ascending: false })
    .limit(10)

  if (error) {
    return Response.json(
      { error: 'Failed to fetch missing numbers', detail: error.message },
      { status: 500 }
    )
  }

  return Response.json((data ?? []) as LotteryStat[])
}
