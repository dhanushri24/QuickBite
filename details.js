// Apply saved theme
const savedTheme = localStorage.getItem("quickbiteTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
} else {
    document.body.classList.remove("dark-mode");
}
import { loadMenu } from "./api.js";

// Get food ID from URL
const params = new URLSearchParams(window.location.search);
const foodId = Number(params.get("id"));

// Load menu data
const menu = await loadMenu();

// Find selected food
const food = menu.find(item => item.id === foodId);

const container = document.getElementById("productDetails");

const foodImages = {
    1: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
    2: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600",
    3: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=600",
    4: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600",
    5: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600",
    6: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600"
};

if (!food) {
    container.innerHTML = "<h2>Food item not found!</h2><a href='index.html'>Back to Menu</a>";
} else {
    container.innerHTML = `
        <div class="details-card">
            <img src="${foodImages[food.id]}" alt="${food.name}">

            <div class="details-info">
                <span>${food.category}</span>
                <h1>${food.name}</h1>
                <h2>₹${food.price}</h2>

                <p>
                    Freshly prepared and delicious!
                </p>

                <p>
                    Availability: ${food.available ? "Available" : "Unavailable"}
                </p>

                <a href="index.html#menu" class="primary-btn">
                    Back to Menu
                </a>
            </div>
        </div>
    `;
}