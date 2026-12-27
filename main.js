import { loadMenu } from "./api.js";
import { displayMenu } from "./ui.js";
import { setCategory, setSearchText, debounce } from "./utils.js";

let menu = [];
let cart = [];
let sortOrder = "default";

function renderMenu() {
    displayMenu(menu, addToCart, sortOrder);
}

function addToCart(id) {
    const food = menu.find(item => item.id === id);

    if (!food || !food.available) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...food, quantity: 1 });
    }

    updateCart();
}

function updateCart() {
    const totalCount = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.querySelector(".cart-btn").innerHTML =
        `🛒 My Cart (${totalCount})`;
}

document.querySelector(".cart-btn").addEventListener("click", () => {
    document.getElementById("cartModal").style.display = "flex";
});

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", debounce(event => {
    setSearchText(event.target.value);
    renderMenu();
}, 300));

document.querySelectorAll(".category-btn").forEach(button => {
    button.addEventListener("click", () => {
        const category = button.textContent.trim();

        if (category.includes("All")) {
            setCategory("All");
        } else if (category.includes("Coffee")) {
            setCategory("Coffee");
        } else if (category.includes("Snacks")) {
            setCategory("Snacks");
        } else if (category.includes("Meals")) {
            setCategory("Meals");
        }

        renderMenu();
    });
});
document.getElementById("sortSelect").addEventListener("change", function () {
    sortOrder = this.value;
    renderMenu();
});
menu = await loadMenu();
renderMenu();
updateCart();