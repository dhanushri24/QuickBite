export let currentCategory = "All";
export let searchText = "";

export function setCategory(category) {
    currentCategory = category;
}

export function setSearchText(text) {
    searchText = text.toLowerCase().trim();
}

// Debounce search input (300ms)
export function debounce(callback, delay = 300) {
    let timer;

    return (...args) => {
        clearTimeout(timer);

        timer = setTimeout(() => {
            callback(...args);
        }, delay);
    };
}

// Sort food items by price
export function sortByPrice(items, order = "low-high") {
    return [...items].sort((a, b) => {
        return order === "low-high"
            ? a.price - b.price
            : b.price - a.price;
    });
}