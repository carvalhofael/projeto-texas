import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://pkkcbgbtqtpsctgrokbm.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBra2NiZ2J0cXRwc2N0Z3Jva2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5NjA1NTEsImV4cCI6MjEwMTUzNjU1MX0.fgnAu2RZOw_jv1fYIWlhG6Oa1YcFat0ogGFex15Xdl8";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
