import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mnfhibhictxoiyguqdds.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_id9J6Z_nJIeoEWadQ33Yag_cbwlSG92";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
