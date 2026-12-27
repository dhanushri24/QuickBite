export async function loadMenu() {
    try {
        console.log("Loading menu.json...");

        const response = await fetch("./menu.json");

        console.log("Response status:", response.status);

        if (!response.ok) {
            throw new Error(`Menu loading failed: ${response.status}`);
        }

        const menu = await response.json();

        console.log("Menu loaded successfully:", menu);

        return menu;

    } catch (error) {
        console.error("API ERROR:", error);
        return [];
    }
}
