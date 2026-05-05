export const dynamic = 'force-dynamic'

import type { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { getSupabaseConfigError, supabaseAdmin } from '@/lib/supabase'
import type { DreamEntry } from '@/types/lottery'

interface DreamRequest {
  text: string
}

interface DreamResponse {
  numbers: string[]
  source: 'dictionary' | 'ai'
  reason: string
}

interface ClaudeNumbers {
  numbers_2digit: string[]
  numbers_3digit: string[]
  reason: string
}

const anthropic = new Anthropic()

export async function POST(req: NextRequest): Promise<Response> {
  const configError = getSupabaseConfigError()
  if (configError) {
    return Response.json({ error: 'Supabase is not configured', detail: configError }, { status: 503 })
  }

  let body: DreamRequest
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { text } = body
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return Response.json({ error: 'text field is required' }, { status: 400 })
  }

  const trimmedText = text.trim()

  // Step 1: Fast path — search dream_dictionary by substring match.
  // Thai dream text is often written without spaces, e.g. "ฝันเห็นงู".
  const { data: dictData, error: dictError } = await supabaseAdmin
    .from('dream_dictionary')
    .select('*')

  if (dictError) {
    return Response.json(
      { error: 'Failed to query dream dictionary', detail: dictError.message },
      { status: 500 }
    )
  }

  const entry = ((dictData ?? []) as DreamEntry[])
    .sort((a, b) => b.keyword.length - a.keyword.length)
    .find((item) => trimmedText.includes(item.keyword))

  if (entry) {
    return Response.json({
      numbers: entry.numbers,
      source: 'dictionary',
      reason: `พบคำ "${entry.keyword}" ในตำราทำนายฝัน`,
    } as DreamResponse)
  }

  // Step 2: Fallback — call Claude Haiku to analyze the dream
  const prompt = `คุณเป็นผู้เชี่ยวชาญตำราทำนายฝันไทย วิเคราะห์ความฝัน: ${trimmedText} แล้วแนะนำเลข 2 ตัวและ 3 ตัวที่เหมาะสม ตอบ JSON เท่านั้น: {"numbers_2digit": string[], "numbers_3digit": string[], "reason": string}`

  let aiResult: ClaudeNumbers
  try {
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 256,
      messages: [{ role: 'user', content: prompt }],
    })

    const rawContent = message.content[0]
    if (rawContent.type !== 'text') {
      throw new Error('Unexpected response type from Claude')
    }

    const jsonMatch = rawContent.text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No JSON found in Claude response')
    }

    aiResult = JSON.parse(jsonMatch[0]) as ClaudeNumbers
  } catch (err) {
    return Response.json(
      {
        error: 'Failed to analyze dream with AI',
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    )
  }

  const numbers = [
    ...(aiResult.numbers_2digit ?? []),
    ...(aiResult.numbers_3digit ?? []),
  ]

  return Response.json({
    numbers,
    source: 'ai',
    reason: aiResult.reason ?? '',
  } as DreamResponse)
}
