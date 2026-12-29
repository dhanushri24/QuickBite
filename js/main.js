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

    const button = this.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Saving Order...";

    try {
    await fetch("https://mnfhibhictxoiyguqdds.supabase.co/rest/v1/", {
        method: "HEAD",
        cache: "no-store"
    });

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
    status: "Pending",
    customer_name: document.getElementById("customerName").value.trim(),
    phone: document.getElementById("customerPhone").value.trim(),
    address: document.getElementById("customerAddress").value.trim(),
    payment_method: document.getElementById("paymentMethod").value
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

    if (!navigator.onLine || error instanceof TypeError) {
        showToast("You are offline! Please check your internet.");
    } else {
        showToast("Order failed: " + error.message);
    }
}finally {
        button.disabled = false;
        button.textContent = "Place Order";
    }
});

function closeOrders() {
    document.getElementById("ordersModal").style.display = "none";
}
function viewReceipt(orderId) {
    window.location.href =
        `receipt.html?id=${encodeURIComponent(orderId)}`;
}

window.viewReceipt = viewReceipt;
async function displayOrders() {
    const ordersList = document.getElementById("ordersList");

    ordersList.innerHTML = "<p>Loading your orders...</p>";

    try {
        // Get currently logged-in user
        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            ordersList.textContent = "Please log in to view your orders.";
            return;
        }

        // Fetch only this user's orders
        const { data: orders, error: ordersError } = await supabase
            .from("orders")
            .select("id, created_at, total_amount, status, customer_name, phone, address, payment_method")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (ordersError) throw ordersError;

        if (!orders || orders.length === 0) {
            ordersList.innerHTML = `
                <div class="empty-orders">
                    <h3>No Orders Yet! 🍽️</h3>
                    <p>Your delicious orders will appear here.</p>
                </div>
            `;
            return;
        }

        // Fetch items belonging to these orders
        const orderIds = orders.map(order => order.id);

        const { data: items, error: itemsError } = await supabase
            .from("order_items")
            .select("order_id, item_name, unit_price, quantity")
            .in("order_id", orderIds);

        if (itemsError) throw itemsError;

        // Safely display database text
        const safe = value => {
            const div = document.createElement("div");
            div.textContent = value ?? "";
            return div.innerHTML;
        };

        ordersList.innerHTML = orders.map(order => {
            const orderItems = items.filter(
                item => item.order_id === order.id
            );

            return `
                <div class="order-card">
                    <h3>📦 Order #QB${order.id}</h3>
                    <p><strong>Customer:</strong> ${safe(order.customer_name)}</p>
                    <p><strong>Phone:</strong> ${safe(order.phone)}</p>
                    <p><strong>Address:</strong> ${safe(order.address)}</p>
                    <p><strong>Amount:</strong> ₹${order.total_amount}</p>
                    <p><strong>Payment:</strong> ${safe(order.payment_method)}</p>
                    <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
                    <p><strong>Status:</strong> ${safe(order.status)}</p>
                    <hr>
                    <h4>Ordered Items</h4>

                    ${orderItems.map(item => `
                        <p>${safe(item.item_name)} × ${item.quantity}</p>
                    `).join("")}

                    <button class="receipt-btn"
                        onclick="viewReceipt('QB${order.id}')">
                        🧾 View Receipt
                    </button>
                </div>
            `;
        }).join("");

    } catch (error) {
        console.error("Orders loading error:", error);
        ordersList.textContent = "Unable to load orders. Please try again.";
    }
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
window.openOrders = openOrders;