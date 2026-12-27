export let currentCategory = "All";
export let searchText = "";

export function setCategory(category) {
    currentCategory = category;
}

export function setSearchText(text) {
    searchText = text.toLowerCase().trim();
}

export function debounce(callback, delay = 300) {
    let timer;

    return (...args) => {
        clearTimeout(timer);

        timer = setTimeout(() => {
            callback(...args);
        }, delay);
    };
}

export function sortByPrice(items, order = "low-high") {
    return [...items].sort((a, b) => {
        return order === "low-high"
            ? a.price - b.price
            : b.price - a.price;
    });
}