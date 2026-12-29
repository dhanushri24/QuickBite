// GLOBAL VARIABLES

let menu = [];
let cart = [];

let currentCategory = "All";
let searchText = "";


// LOAD MENU FROM JSON

async function loadMenu() {

    try {

        const response = await fetch("../menu.json");

        if (!response.ok) {
            throw new Error("Unable to load menu.json");
        }

        menu = await response.json();

        displayMenu();

    } catch (error) {

        console.error(error);

        document.getElementById("menuContainer").innerHTML =
            "<p>Unable to load menu. Please try again.</p>";

    }

}


function displayMenu() {

    const container = document.getElementById("menuContainer");

    container.innerHTML = "";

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

    filteredMenu.forEach(item => {

        const card = document.createElement("div");

        card.className = "food-card";

        if (!item.available) {
            card.classList.add("unavailable");
        }

        const image = foodImages[item.id];

        card.innerHTML = `

            <div class="food-image">

                <img src="${image}" alt="${item.name}">

                <span class="food-category">
                    ${item.category}
                </span>

            </div>

            <div class="food-details">

                <h3>${item.name}</h3>

                <p class="food-description">
                    Freshly prepared and delicious!
                </p>

                <div class="food-bottom">

                    <span class="price">₹${item.price}</span>

                    <button
                        ${!item.available ? "disabled" : ""}
                        onclick="addToCart(${item.id})">

                        ${item.available ? "+ Add" : "Unavailable"}

                    </button>

                </div>

            </div>

        `;

        container.appendChild(card);

    });

}


// ADD TO CART

function addToCart(id) {

    const food = menu.find(item => item.id === id);

    if (!food || !food.available) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({

            ...food,

            quantity: 1

        });

    }

    updateCart();

}


// INCREASE QUANTITY

function increaseQuantity(id) {

    const item = cart.find(item => item.id === id);

    if (item) {

        item.quantity++;

    }

    updateCart();

}


// DECREASE QUANTITY

function decreaseQuantity(id) {

    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity--;

    if (item.quantity <= 0) {

        cart = cart.filter(food => food.id !== id);

    }

    updateCart();

}


// REMOVE ITEM

function removeItem(id) {

    cart = cart.filter(item => item.id !== id);

    updateCart();

}


// UPDATE CART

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


    cartItems.innerHTML = "";

    let total = 0;


    cart.forEach(item => {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;


        const div = document.createElement("div");

        div.className = "cart-item";

        div.innerHTML = `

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

        `;

        cartItems.appendChild(div);

    });


    totalElement.innerText = total;

}


// OPEN CART

function openCart() {

    document.getElementById("cartModal").style.display = "flex";

    updateCart();

}


// CLOSE CART

function closeCart() {

    document.getElementById("cartModal").style.display = "none";

}

// CHECKOUT

function checkout() {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;

    }

    closeCart();

    document.getElementById("checkoutModal").style.display = "flex";

    displayCheckoutSummary();

}


// PLACE ORDER

document.getElementById("checkoutForm").addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) return;

    const name = document.getElementById("customerName").value;

    const phone = document.getElementById("customerPhone").value;

    const address = document.getElementById("customerAddress").value;

    const payment = document.getElementById("paymentMethod").value;

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const order = {

        orderId: "QB" + Date.now(),

        customer: name,

        phone: phone,

        address: address,

        payment: payment,

        items: cart.map(item => ({...item})),

        total: total,

        date: new Date().toLocaleString(),

        status: "Order Confirmed"

    };


    // SAVE ORDER

    let orders = JSON.parse(localStorage.getItem("quickbiteOrders")) || [];

    orders.unshift(order);

    localStorage.setItem("quickbiteOrders", JSON.stringify(orders));


    alert("🎉 Your order has been placed successfully!");


    cart = [];

    updateCart();

    document.getElementById("checkoutForm").reset();

    closeCheckout();

});


// DISPLAY ORDER SUMMARY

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


// CLOSE CHECKOUT

function closeCheckout() {

    document.getElementById("checkoutModal").style.display = "none";

}
// ===============================
// MY ORDERS
// ===============================

// OPEN MY ORDERS

function openOrders() {

    document.getElementById("ordersModal").style.display = "flex";

    displayOrders();

}


// CLOSE MY ORDERS

function closeOrders() {

    document.getElementById("ordersModal").style.display = "none";

}


// DISPLAY MY ORDERS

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



// CONNECT CART BUTTON

document.querySelector(".cart-btn").onclick = openCart;
// CATEGORY FILTER

function filterCategory(category, button) {

    currentCategory = category;

    // Remove active class from all category buttons
    document.querySelectorAll(".category-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    // Highlight selected category
    if (button) {
        button.classList.add("active");
    }

    displayMenu();
}


// SEARCH FOOD ITEMS

document.getElementById("searchInput").addEventListener("input", function() {

    searchText = this.value.toLowerCase().trim();

    displayMenu();

});


// INITIALIZE

loadMenu();

updateCart();
