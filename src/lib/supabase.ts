import { createClient } from "@supabase/supabase-js";
export const db =
  import.meta.env.VITE_CRM_MODE === "staff"
    ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
    : null;
