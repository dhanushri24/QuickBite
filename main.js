import { loadMenu } from "./api.js";
import { displayMenu } from "./ui.js";
import { setCategory, setSearchText, debounce } from "./utils.js";

let menu = [];
let cart = [];
let sortOrder = "default";
let orders = JSON.parse(localStorage.getItem("quickbiteOrders")) || [];
// Show Toast Notification
let toastTimer;

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}
function renderMenu() {
    console.log("Current sort order:", sortOrder);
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
    showToast(`${food.name} added to cart!`);
}
function updateCart() {
    // Update cart count
    const totalCount = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.querySelector(".cart-btn").innerHTML =
        `🛒 My Cart (${totalCount})`;

    // Display cart items
    const cartItems = document.getElementById("cartItems");

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty!</p>";
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <h3>${item.name}</h3>
                <p>Price: ₹${item.price}</p>
                <p>Quantity: ${item.quantity}</p>
                <p>Subtotal: ₹${item.price * item.quantity}</p>

                <button data-remove-id="${item.id}">
                    Remove
                </button>
            </div>
        `).join("");
    }

    // Calculate total
    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    document.getElementById("cartTotal").textContent = total;
}
document.getElementById("cartItems").addEventListener("click", function(event) {
    const removeButton = event.target.closest("[data-remove-id]");

    if (!removeButton) return;

    const id = Number(removeButton.dataset.removeId);

    cart = cart.filter(item => item.id !== id);

    updateCart();
});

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
    console.log("Selected sort:", sortOrder);
    renderMenu();
});

menu = await loadMenu();
renderMenu();
updateCart();
window.closeCart = function() {
    document.getElementById("cartModal").style.display = "none";
};

window.checkout = function() {
    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    document.getElementById("confirmModal").style.display = "flex";
};
// Get theme button
const themeToggle = document.getElementById("themeToggle");

// Load saved theme
const savedTheme = localStorage.getItem("quickbiteTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
} else {
    document.body.classList.remove("dark-mode");
}

// Update button text on page load
function updateThemeButton() {
    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}

updateThemeButton();

// Toggle theme
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "quickbiteTheme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();
});
const confirmModal = document.getElementById("confirmModal");

document.getElementById("cancelOrder").addEventListener("click", () => {
    confirmModal.style.display = "none";
});

document.getElementById("confirmOrder").addEventListener("click", () => {

    // Save order details
    const order = {
        id: Date.now(),
        items: cart.map(item => ({ ...item })),
        total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
        date: new Date().toLocaleString()
    };

    orders.push(order);

    localStorage.setItem("quickbiteOrders", JSON.stringify(orders));

    // Clear cart
    cart = [];
    updateCart();

    confirmModal.style.display = "none";
    document.getElementById("cartModal").style.display = "none";

    showToast("🎉 Order placed successfully!");
});
confirmModal.addEventListener("click", (event) => {
    if (event.target === confirmModal) {
        confirmModal.style.display = "none";
    }
});

document.getElementById("closeConfirm").addEventListener("click", () => {
    confirmModal.style.display = "none";
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        confirmModal.style.display = "none";
    }
});
window.openCart = function() {
    document.getElementById("cartModal").style.display = "flex";
};
window.openOrders = function() {
    displayOrders();
    document.getElementById("ordersModal").style.display = "flex";
};
window.closeOrders = function() {
    document.getElementById("ordersModal").style.display = "none";
};
function displayOrders() {
    const ordersList = document.getElementById("ordersList");

    if (orders.length === 0) {
        ordersList.innerHTML = "<p>No orders placed yet!</p>";
        return;
    }

    ordersList.innerHTML = [...orders].reverse().map(order => `
        <div class="order-card">
            <h3>Order #${order.id}</h3>
            <p>📅 ${order.date}</p>

            ${order.items.map(item => `
                <p>${item.name} × ${item.quantity} — ₹${item.price * item.quantity}</p>
            `).join("")}

            <h4>Total: ₹${order.total}</h4>
        </div>
    `).join("");
}