import { createClient } from '@supabase/supabase-js'

function isValidSupabaseUrl(value: string | undefined): boolean {
  try {
    const parsed = new URL(value ?? '')
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const configuredSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'placeholder'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? supabaseAnonKey
const supabaseUrl = isValidSupabaseUrl(configuredSupabaseUrl)
  ? configuredSupabaseUrl as string
  : 'https://example.invalid'

export function getSupabaseConfigError(): string | null {
  if (!isValidSupabaseUrl(configuredSupabaseUrl)) {
    return 'Invalid or missing NEXT_PUBLIC_SUPABASE_URL'
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return 'Missing NEXT_PUBLIC_SUPABASE_ANON_KEY'
  }
  return null
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)
