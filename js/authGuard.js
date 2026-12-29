import { supabase } from "./supabaseClient.js";

export async function requireAuth() {

    const { data, error } = await supabase.auth.getSession();

    if (error) {
        console.error("Authentication check failed:", error.message);
        window.location.replace("auth.html");
        return false;
    }

    if (!data.session) {
        window.location.replace("auth.html");
        return false;
    }

    // Detect logout in this or another browser tab
    supabase.auth.onAuthStateChange((event) => {

        if (event === "SIGNED_OUT") {
            window.location.replace("auth.html");
        }

    });

    return true;
}