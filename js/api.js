import { supabase } from "./supabaseClient.js";

export async function loadMenu() {
    try {
        const { data, error } = await supabase
            .from("items")
            .select("id, name, category, price, is_available, is_archived")
            .eq("is_archived", false)
            .eq("is_available", true)
            .order("id", { ascending: true });

        if (error) {
            throw error;
        }

        return data.map(item => ({
            ...item,
            available: item.is_available
        }));

    } catch (error) {
        console.error("Unable to load cloud menu:", error);
        return [];
    }
}