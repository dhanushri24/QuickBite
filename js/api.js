export async function loadMenu() {
    try {
        const response = await fetch("../menu.json");

        if (!response.ok) {
            throw new Error("Unable to load menu.json");
        }

        const menu = await response.json();
        return menu;

    } catch (error) {
        console.error(error);
        return [];
    }
}