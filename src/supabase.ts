import { createClient } from "@supabase/supabase-js";

// Both values are public by design; data is protected by Row Level Security.
// Never put a secret or service_role key here.
const url = "";
const publishableKey = "";

export const supabase = url && publishableKey ? createClient(url, publishableKey) : null;
