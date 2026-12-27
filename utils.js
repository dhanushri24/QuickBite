export let currentCategory = "All";
export let searchText = "";

export function setCategory(category) {
    currentCategory = category;
}

export function setSearchText(text) {
    searchText = text.toLowerCase().trim();
}