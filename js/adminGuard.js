import { supabase } from "./supabaseClient.js";

export async function requireAdmin() {
    const {
        data: { session },
        error
    } = await supabase.auth.getSession();

    if (error || !session) {
        window.location.href = "../auth.html";
        return false;
    }

    const { data, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", session.user.id)
        .maybeSingle();

    if (adminError || !data) {
        window.location.href = "../index.html";
        return false;
    }

    return true;
}