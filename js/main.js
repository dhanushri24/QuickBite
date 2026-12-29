import { supabase } from "./supabaseClient.js";
import "./supabaseClient.js";
import { loadMenu } from "./api.js";
import { displayMenu } from "./ui.js";
import { setCategory, setSearchText, debounce } from "./utils.js";
// TOAST NOTIFICATION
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
// CUSTOM CONFIRMATION MODAL
let confirmCallback = null;

function showConfirm(message, callback) {
    document.getElementById("confirmMessage").textContent = message;

    confirmCallback = callback;

    document.getElementById("confirmModal").style.display = "flex";
}

function closeConfirm() {
    document.getElementById("confirmModal").style.display = "none";
    confirmCallback = null;
}

document.getElementById("confirmYes").addEventListener("click", () => {
    if (confirmCallback) {
        confirmCallback();
    }

    closeConfirm();
});

document.getElementById("confirmNo").addEventListener("click", closeConfirm);

document.getElementById("confirmClose").addEventListener("click", closeConfirm);
// Close confirmation modal when clicking outside
document.getElementById("confirmModal").addEventListener("click", event => {
    if (event.target.id === "confirmModal") {
        closeConfirm();
    }
});

// Close confirmation modal using Escape
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeConfirm();
    }
});
let menu = [];

let cart = JSON.parse(
    localStorage.getItem("quickbiteCart")
) || [];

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
    showToast(`${food.name} added to cart! 🛒`);
}

function updateCart() {
    const cartItems = document.getElementById("cartItems");
    const totalElement = document.getElementById("cartTotal");

    const totalCount = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.querySelector(".cart-btn").innerHTML =
        `🛒 My Cart (${totalCount})`;

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<div class="empty-cart">Your cart is empty! 🍽️</div>';

        totalElement.innerText = "0";
        return;
    }
    localStorage.setItem(
    "quickbiteCart",
    JSON.stringify(cart)
);

   const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
);

cartItems.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.quantity;

        return `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>₹${item.price} × ${item.quantity}</p>
                </div>

                <div class="quantity-controls">
                    <button onclick="decreaseQuantity(${item.id})">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="increaseQuantity(${item.id})">+</button>
                    <button class="remove-btn"
                        onclick="removeItem(${item.id})">✕</button>
                </div>
            </div>
        `;
    }).join("");

    totalElement.innerText = total;
}
function increaseQuantity(id) {
    const item = cart.find(item => item.id === id);

    if (item) {
        item.quantity++;
    }

    updateCart();
}

function decreaseQuantity(id) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity--;

    if (item.quantity <= 0) {
        cart = cart.filter(food => food.id !== id);
    }

    updateCart();
}
function removeItem(id) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    showConfirm(`Remove ${item.name} from your cart?`, () => {
        cart = cart.filter(food => food.id !== id);

        updateCart();

        showToast("Item removed from cart!");
    });
}
function openCart() {
    document.getElementById("cartModal").style.display = "flex";
    updateCart();
}

function closeCart() {
    document.getElementById("cartModal").style.display = "none";
}
function checkout() {
    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    closeCart();

    document.getElementById("checkoutModal").style.display = "flex";

    displayCheckoutSummary();
}

function displayCheckoutSummary() {
    const summary = document.getElementById("checkoutSummary");
    let total = 0;

    summary.innerHTML = "";

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        summary.innerHTML += `
            <p>
                ${item.name} × ${item.quantity}
                — ₹${itemTotal}
            </p>
        `;
    });

    document.getElementById("finalAmount").innerText = total;
}

function closeCheckout() {
    document.getElementById("checkoutModal").style.display = "none";
}
function openOrders() {
    document.getElementById("ordersModal").style.display = "flex";
    displayOrders();
}
document.getElementById("checkoutForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    if (!navigator.onLine) {
        showToast("You are offline! Please check your internet.");
        return;
    }

    const button = this.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Saving Order...";

    try {
        const {
            data: { user },
            error: userError
        } = await supabase.auth.getUser();

        if (userError || !user) {
            throw new Error("Please login again to place your order.");
        }

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        // Save main order
        const { data: order, error: orderError } = await supabase
            .from("orders")
            .insert({
                user_id: user.id,
                total_amount: total,
                status: "Pending"
            })
            .select("id")
            .single();

        if (orderError) throw orderError;

        // Save individual order items
        const orderItems = cart.map(item => ({
            order_id: order.id,
            item_id: item.id,
            item_name: item.name,
            unit_price: item.price,
            quantity: item.quantity
        }));

        const { error: itemsError } = await supabase
            .from("order_items")
            .insert(orderItems);

        if (itemsError) throw itemsError;

        // Keep existing local order history
        const localOrder = {
            orderId: "QB" + order.id,
            customer: document.getElementById("customerName").value,
            phone: document.getElementById("customerPhone").value,
            address: document.getElementById("customerAddress").value,
            payment: document.getElementById("paymentMethod").value,
            items: cart.map(item => ({ ...item })),
            total,
            date: new Date().toLocaleString(),
            status: "Order Confirmed"
        };

        const orders = JSON.parse(
            localStorage.getItem("quickbiteOrders")
        ) || [];

        orders.unshift(localOrder);

        localStorage.setItem(
            "quickbiteOrders",
            JSON.stringify(orders)
        );

        // Clear cart only after both Supabase saves succeed
        cart = [];
        updateCart();

        localStorage.removeItem("quickbiteCart");

        this.reset();
        closeCheckout();

        showToast("🎉 Your order has been placed successfully!");

    } catch (error) {
        console.error("Checkout error:", error);
        showToast("Order failed: " + error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Place Order";
    }
});

function closeOrders() {
    document.getElementById("ordersModal").style.display = "none";
}

function displayOrders() {
    const orders = JSON.parse(
        localStorage.getItem("quickbiteOrders")
    ) || [];

    const ordersList = document.getElementById("ordersList");

    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-orders">
                <h3>No Orders Yet! 🍽️</h3>
                <p>Your delicious orders will appear here.</p>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <h3>📦 Order #${order.orderId}</h3>
            <p><strong>Customer:</strong> ${order.customer}</p>
            <p><strong>Phone:</strong> ${order.phone}</p>
            <p><strong>Address:</strong> ${order.address}</p>
            <p><strong>Amount:</strong> ₹${order.total}</p>
            <p><strong>Payment:</strong> ${order.payment}</p>
            <p><strong>Date:</strong> ${order.date}</p>
            <p><strong>Status:</strong> ${order.status}</p>
            <hr>
            <h4>Ordered Items</h4>
            ${order.items.map(item => `
                <p>${item.name} × ${item.quantity}</p>
            `).join("")}
        </div>
    `).join("");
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
// CONNECT MODULE FUNCTIONS TO HTML
window.openCart = openCart;
window.closeCart = closeCart;
window.checkout = checkout;
window.closeCheckout = closeCheckout;

window.openOrders = openOrders;
window.closeOrders = closeOrders;

window.increaseQuantity = increaseQuantity;
window.decreaseQuantity = decreaseQuantity;
window.removeItem = removeItem;

window.filterCategory = (category, button) => {
    setCategory(category);

    document.querySelectorAll(".category-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }

    renderMenu();
};
menu = await loadMenu();
renderMenu();
updateCart();
// DARK / LIGHT THEME TOGGLE
const themeToggle = document.getElementById("themeToggle");

// Load saved theme
const savedTheme = localStorage.getItem("quickbiteTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}

// Toggle theme
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("quickbiteTheme", isDark ? "dark" : "light");
});
// FOOD DETAILS POPUP CLOSE
window.closeFoodDetails = function () {
    document.getElementById("foodDetailsModal").style.display = "none";
};

// Close popup when clicking outside
document.getElementById("foodDetailsModal").addEventListener("click", function (event) {
    if (event.target === this) {
        this.style.display = "none";
    }
});
// LOGOUT FUNCTIONALITY
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async () => {

    logoutBtn.disabled = true;
    logoutBtn.textContent = "Logging out...";

    try {
        const { error } = await supabase.auth.signOut();

        if (error) {
            throw error;
        }

        window.location.replace("auth.html");

    } catch (error) {
        showToast("Logout failed: " + error.message);

        logoutBtn.disabled = false;
        logoutBtn.textContent = "🚪 Logout";
    }

});