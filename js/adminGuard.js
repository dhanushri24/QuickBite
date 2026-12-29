import { supabase } from "./supabaseClient.js";

export async function requireAdmin() {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        window.location.href = "./auth.html";
        return false;
    }

    const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

    if (adminError || !admin) {
        window.location.href = "./index.html";
        return false;
    }

    return true;
}