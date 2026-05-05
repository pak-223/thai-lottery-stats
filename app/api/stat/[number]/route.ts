export const dynamic = 'force-dynamic'

import type { NextRequest } from 'next/server'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { LotteryStat } from '@/types/lottery'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ number: string }> }
): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  const { number } = await params

  if (!number || !/^\d{2,6}$/.test(number)) {
    return Response.json({ error: 'Invalid number parameter' }, { status: 400 })
  }

  const type =
    number.length === 2 ? '2digit' : number.length === 3 ? '3digit' : '6digit'

  const { data, error } = await supabaseAdmin
    .from('lottery_stats')
    .select('*')
    .eq('number', number)
    .eq('type', type)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return Response.json({ error: 'Number not found' }, { status: 404 })
    }
    return Response.json(
      { error: 'Failed to fetch stat', detail: error.message },
      { status: 500 }
    )
  }

  if (!data) {
    return Response.json({ error: 'Number not found' }, { status: 404 })
  }

  return Response.json(data as LotteryStat)
}
