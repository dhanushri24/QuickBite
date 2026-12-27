import { currentCategory, searchText } from "./utils.js";

export function displayMenu(menu, addToCart) {
    const container = document.getElementById("menuContainer");

    const filteredMenu = menu.filter(item => {
        const categoryMatch =
            currentCategory === "All" ||
            item.category === currentCategory;

        const searchMatch =
            item.name.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        return categoryMatch && searchMatch;
    });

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

    container.querySelectorAll(".add-to-cart-btn").forEach(button => {
        button.addEventListener("click", () => {
            addToCart(Number(button.dataset.id));
        });
    });
}