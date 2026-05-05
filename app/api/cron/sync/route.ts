export const dynamic = 'force-dynamic'

import type { NextRequest } from 'next/server'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import { fetchLatestLottery } from '@/lib/glo-api'

interface SyncResponse {
  synced: boolean
  draw_date: string
  stats_updated?: boolean
}

function firstValue(value: unknown): string | null {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : null
  return typeof value === 'string' ? value : null
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

export async function POST(req: NextRequest): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  // Verify Vercel Cron authorization
  const authHeader = req.headers.get('authorization')
  const expectedToken = `Bearer ${process.env.CRON_SECRET}`

  if (!process.env.CRON_SECRET || authHeader !== expectedToken) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Fetch latest lottery data from GLO API
  let rawData: Record<string, unknown>
  try {
    rawData = await fetchLatestLottery()
  } catch (err) {
    return Response.json(
      {
        error: 'Failed to fetch from GLO API',
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 502 }
    )
  }

  if (!rawData) {
    return Response.json({ error: 'No data returned from GLO API' }, { status: 502 })
  }

  const drawDate = rawData.date as string | undefined
  if (!drawDate) {
    return Response.json({ error: 'draw_date missing from GLO API response' }, { status: 502 })
  }

  const first = firstValue(rawData.first)
  const last2 = firstValue(rawData.last2)

  if (!first || !last2) {
    return Response.json({ error: 'first or last2 missing from GLO API response' }, { status: 502 })
  }

  // Check if this draw_date already exists
  const { data: existing, error: checkError } = await supabaseAdmin
    .from('lottery_results')
    .select('draw_date')
    .eq('draw_date', drawDate)
    .maybeSingle()

  if (checkError) {
    return Response.json(
      { error: 'Failed to check existing records', detail: checkError.message },
      { status: 500 }
    )
  }

  if (existing) {
    return Response.json({ synced: false, draw_date: drawDate } as SyncResponse)
  }

  // Insert new lottery result
  const { error: insertError } = await supabaseAdmin
    .from('lottery_results')
    .insert({
      draw_date: drawDate,
      first,
      second: stringArray(rawData.second),
      third: stringArray(rawData.third),
      fourth: stringArray(rawData.fourth),
      fifth: stringArray(rawData.fifth),
      last2,
      last3f: stringArray(rawData.last3f),
      last3b: stringArray(rawData.last3b),
      near1: stringArray(rawData.near1),
      pdf_url: rawData.pdf_url ?? null,
      youtube_url: rawData.youtube_url ?? null,
    })

  if (insertError) {
    return Response.json(
      { error: 'Failed to insert lottery result', detail: insertError.message },
      { status: 500 }
    )
  }

  // Update lottery_stats after successful insert
  const { error: rpcError } = await supabaseAdmin.rpc('update_lottery_stats', {
    p_draw_date: drawDate,
  })

  if (rpcError) {
    // Insert succeeded but stats update failed — return partial success
    return Response.json(
      {
        synced: true,
        draw_date: drawDate,
        stats_updated: false,
        stats_error: rpcError.message,
      } as SyncResponse & { stats_error: string },
      { status: 207 }
    )
  }

  return Response.json({ synced: true, draw_date: drawDate, stats_updated: true } as SyncResponse)
}
