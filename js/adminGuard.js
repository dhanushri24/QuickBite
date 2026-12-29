import { supabase } from "./supabaseClient.js";

export async function requireAdmin() {
    console.log("ADMIN GUARD STARTED");

    const { data, error } = await supabase.auth.getUser();

    console.log("USER:", data.user);
    console.log("AUTH ERROR:", error);

    if (error || !data.user) {
        console.log("No logged-in user");
        window.location.href = "./auth.html";
        return false;
    }

    const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

    console.log("ADMIN RECORD:", admin);
    console.log("ADMIN ERROR:", adminError);

    if (adminError || !admin) {
        console.log("Admin verification failed");
        window.location.href = "./index.html";
        return false;
    }

    console.log("ADMIN VERIFIED");
    return true;
}