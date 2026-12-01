import { createClient } from '@supabase/supabase-js'

// Only the public anon key lives in the browser.
// What each person may read or write is enforced in the database (see supabase/schema.sql).
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
