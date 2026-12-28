import { currentCategory, searchText, sortByPrice } from "./utils.js";

export function displayMenu(menu, addToCart, sortOrder = "default") {
    const container = document.getElementById("menuContainer");

    // Filter by category and search text
    let filteredMenu = menu.filter(({ name, category }) => {
        const categoryMatch =
            currentCategory === "All" ||
            category === currentCategory;

        const searchMatch =
            name.toLowerCase().includes(searchText) ||
            category.toLowerCase().includes(searchText);

        return categoryMatch && searchMatch;
    });

    // Sort food items by price
    if (sortOrder !== "default") {
        filteredMenu = sortByPrice(filteredMenu, sortOrder);
    }

    if (filteredMenu.length === 0) {
        container.innerHTML = "<p>No food items found!</p>";
        return;
    }

    const foodImages = {
        1: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600",
        2: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600",
        3: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=600",
        4: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600",
        5: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600",
        6: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600"
    };

    // Display food cards
    container.innerHTML = filteredMenu.map(item => `
        <div class="food-card ${!item.available ? "unavailable" : ""}">
            <div class="food-image">
                <img src="${foodImages[item.id]}" alt="${item.name}">
                <span class="food-category">${item.category}</span>
            </div>

            <div class="food-details">
                <h3>${item.name}</h3>

                <p class="food-description">
                    Freshly prepared and delicious!
                </p>
            <button class="view-details-btn" data-details-id="${item.id}">
    View Details →
</button>

                <div class="food-bottom">
                    <span class="price">₹${item.price}</span>

                    <button
                        data-id="${item.id}"
                        class="add-to-cart-btn"
                        ${!item.available ? "disabled" : ""}>
                        ${item.available ? "+ Add" : "Unavailable"}
                    </button>
                </div>
            </div>
        </div>
    `).join("");

   // Event delegation
container.onclick = function(event) {

    // View Details
    const detailsButton = event.target.closest(".view-details-btn");

    if (detailsButton) {
        const foodId = Number(detailsButton.dataset.detailsId);
        const food = menu.find(item => item.id === foodId);

        if (!food) return;

        document.getElementById("popupFoodImage").src = foodImages[food.id];
        document.getElementById("popupFoodName").textContent = food.name;
        document.getElementById("popupFoodCategory").textContent = food.category;
        document.getElementById("popupFoodPrice").textContent = food.price;

        document.getElementById("foodDetailsModal").style.display = "flex";

        const popupAddButton = document.getElementById("popupAddToCart");

        popupAddButton.disabled = !food.available;
        popupAddButton.textContent = food.available ? "🛒 Add to Cart" : "Unavailable";

        popupAddButton.onclick = () => {
            if (food.available) {
                addToCart(food.id);
                document.getElementById("foodDetailsModal").style.display = "none";
            }
        };

        return;
    }

    // Add to Cart
    const button = event.target.closest(".add-to-cart-btn");

    if (!button || !container.contains(button)) return;

    addToCart(Number(button.dataset.id));
};
}