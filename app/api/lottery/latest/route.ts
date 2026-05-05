export const dynamic = 'force-dynamic'


import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { LotteryResult } from '@/types/lottery'

export async function GET(): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  const { data, error } = await supabaseAdmin
    .from('lottery_results')
    .select('*')
    .order('draw_date', { ascending: false })
    .limit(1)

  if (error) {
    return Response.json(
      { error: 'Failed to fetch latest lottery result', detail: error.message },
      { status: 500 }
    )
  }

  const latest = data?.[0]

  if (!latest) {
    return Response.json({ error: 'No lottery results found' }, { status: 404 })
  }

  return Response.json(latest as LotteryResult)
}
