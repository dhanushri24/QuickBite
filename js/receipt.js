import { supabase } from "./supabaseClient.js";

const params = new URLSearchParams(window.location.search);
const orderId = params.get("id");

const receiptContent = document.getElementById("receiptContent");

async function loadReceipt() {
    try {
        // Validate order ID
        const numericId = Number(orderId?.replace("QB", ""));

        if (!Number.isInteger(numericId) || numericId <= 0) {
            receiptContent.textContent = "Receipt not found!";
            return;
        }

        // Get logged-in user
        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            receiptContent.textContent = "Please log in to view this receipt.";
            return;
        }

        // Fetch only this user's order
        const { data: order, error: orderError } = await supabase
            .from("orders")
            .select("*")
            .eq("id", numericId)
            .eq("user_id", user.id)
            .maybeSingle();

        if (orderError) throw orderError;

        if (!order) {
            receiptContent.textContent = "Receipt not found!";
            return;
        }

        // Fetch order items
        const { data: orderItems, error: itemsError } = await supabase
            .from("order_items")
            .select("item_name, unit_price, quantity")
            .eq("order_id", order.id);

        if (itemsError) throw itemsError;

        // Receipt heading
        const title = document.createElement("h1");
        title.textContent = "🍔 QuickBite";

        const subtitle = document.createElement("h3");
        subtitle.textContent = "ORDER RECEIPT";

        const line = document.createElement("hr");

        const details = document.createElement("div");

        const fields = [
            ["Order ID", "QB" + order.id],
            ["Customer", order.customer_name],
            ["Phone", order.phone],
            ["Address", order.address],
            ["Payment", order.payment_method],
            ["Date", new Date(order.created_at).toLocaleString()],
            ["Status", order.status]
        ];

        fields.forEach(([label, value]) => {
            const p = document.createElement("p");
            p.textContent = `${label}: ${value ?? "N/A"}`;
            details.appendChild(p);
        });

        // Ordered items
        const itemsTitle = document.createElement("h3");
        itemsTitle.textContent = "Ordered Items";

        const items = document.createElement("div");

        orderItems.forEach(item => {
            const p = document.createElement("p");

            const itemTotal =
                Number(item.unit_price) * item.quantity;

            p.textContent =
                `${item.item_name} × ${item.quantity} — ₹${itemTotal}`;

            items.appendChild(p);
        });

        // Total
        const total = document.createElement("h2");
        total.textContent =
            `Total Amount: ₹${order.total_amount}`;

        const thanks = document.createElement("h3");
        thanks.textContent =
            "Thank you for ordering with QuickBite! ❤️";

        receiptContent.replaceChildren(
            title,
            subtitle,
            line,
            details,
            itemsTitle,
            items,
            total,
            thanks
        );

    } catch (error) {
        console.error("Receipt loading error:", error);
        receiptContent.textContent =
            "Unable to load receipt. Please try again.";
    }
}

loadReceipt();