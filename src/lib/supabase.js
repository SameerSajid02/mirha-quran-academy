import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

const validSupabaseUrl = (value) => {
  if (!value) return false
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) && Boolean(url.host)
  } catch {
    return false
  }
}

export const supabaseConfigError =
  !validSupabaseUrl(supabaseUrl) || !supabaseAnonKey
    ? 'Supabase media is not configured. Set a valid VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local, then restart Vite.'
    : null

export const supabase = supabaseConfigError
  ? null
  : createClient(supabaseUrl, supabaseAnonKey)
