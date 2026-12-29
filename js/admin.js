import { supabase } from "./supabaseClient.js";

const searchInput = document.getElementById("adminSearch");
const menuContainer = document.getElementById("adminMenu");
const paginationContainer = document.getElementById("pagination");
const message = document.getElementById("adminMessage");
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        message.textContent = "Logout failed.";
        console.error(error);
        return;
    }

    window.location.href = "./auth.html";
});
const PAGE_SIZE = 10;

let currentPage = 0;
let searchText = "";
let debounceTimer;

async function loadAdminMenu() {
    message.textContent = "Loading menu...";

    const start = currentPage * PAGE_SIZE;
    const end = start + PAGE_SIZE - 1;

    let query = supabase
        .from("items")
        .select(
            "id, name, category, price, is_available, is_archived",
            { count: "exact" }
        );
// Admin dashboard includes archived and unavailable items
   if (searchText) {
    const term = searchText
        .replace(/[%_,()]/g, "");

    query = query.or(
        `name.ilike.%${term}%,category.ilike.%${term}%`
    );
}

    const { data, error, count } = await query
        .order("id", { ascending: true })
        .range(start, end);

    if (error) {
        message.textContent = "Unable to load menu items.";
        console.error(error);
        return;
    }

    menuContainer.replaceChildren();

    if (!data.length) {
        menuContainer.textContent = "No menu items found.";
    }

    data.forEach(item => {
        const row = document.createElement("div");
        row.className = "admin-item";

        const details = document.createElement("div");

        const name = document.createElement("h4");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = `₹${item.price} | ${item.category}`;

        const status = document.createElement("p");
        status.textContent = item.is_archived
            ? "Archived"
            : item.is_available
                ? "Available"
                : "Unavailable";

        details.append(name, price, status);

        const actions = document.createElement("div");

        const availabilityBtn = document.createElement("button");
        availabilityBtn.textContent = item.is_available
            ? "Make Unavailable"
            : "Make Available";

        availabilityBtn.disabled = item.is_archived;
        availabilityBtn.dataset.action = "availability";
        availabilityBtn.dataset.id = item.id;

        const archiveBtn = document.createElement("button");
      

archiveBtn.textContent = item.is_archived
    ? "Unarchive"
    : "Archive";

archiveBtn.disabled = false;
archiveBtn.dataset.action = item.is_archived
    ? "unarchive"
    : "archive";

archiveBtn.dataset.id = item.id;
        
        actions.append(availabilityBtn, archiveBtn);
        row.append(details, actions);
        menuContainer.append(row);
    });

    renderPagination(count || 0);

    message.textContent = `Showing ${data.length} items`;
}

function renderPagination(totalItems) {
    paginationContainer.replaceChildren();

    const totalPages = Math.ceil(totalItems / PAGE_SIZE);

    const pageInfo = document.createElement("span");
    pageInfo.textContent = `Page ${totalPages ? currentPage + 1 : 0} of ${totalPages}`;

    const previousBtn = document.createElement("button");
    previousBtn.textContent = "Previous";
    previousBtn.disabled = currentPage === 0;
    previousBtn.addEventListener("click", () => {
        if (currentPage > 0) {
            currentPage--;
            loadAdminMenu();
        }
    });

    const nextBtn = document.createElement("button");
    nextBtn.textContent = "Next";
    nextBtn.disabled = currentPage >= totalPages - 1;
    nextBtn.addEventListener("click", () => {
        if (currentPage < totalPages - 1) {
            currentPage++;
            loadAdminMenu();
        }
    });

    paginationContainer.append(previousBtn, pageInfo, nextBtn);
}

searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        searchText = searchInput.value.trim();
        currentPage = 0;
        loadAdminMenu();
    }, 300);
});

menuContainer.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    button.disabled = true;
    message.textContent = "Updating item...";

    let updateData;

    if (action === "availability") {
        const { data: item, error } = await supabase
            .from("items")
            .select("is_available")
            .eq("id", id)
            .single();

        if (error || !item) {
            message.textContent = "Unable to read item status.";
            button.disabled = false;
            return;
        }

        updateData = {
            is_available: !item.is_available
        };
   } else if (action === "archive") {
    updateData = {
        is_archived: true
    };
} else if (action === "unarchive") {
    updateData = {
        is_archived: false
    };
}

    const { error } = await supabase
        .from("items")
        .update(updateData)
        .eq("id", id);

    if (error) {
        console.error(error);
        message.textContent = "Update failed.";
        button.disabled = false;
        return;
    }

    message.textContent = "Item updated successfully.";
    loadAdminMenu();
});

loadAdminMenu();
// Export orders report as CSV
const exportBtn = document.getElementById("exportOrdersBtn");

exportBtn.addEventListener("click", async () => {
    exportBtn.disabled = true;
    message.textContent = "Preparing order report...";

    try {
        const { data: orders, error } = await supabase
            .from("orders")
            .select("id, user_id, created_at, total_amount, status")
            .order("created_at", { ascending: false });

        if (error) throw error;

        const headers = [
            "Order ID",
            "User ID",
            "Created At",
            "Total Amount",
            "Status"
        ];

        const rows = orders.map(order => [
            order.id,
            order.user_id,
            order.created_at,
            order.total_amount,
            order.status
        ]);

        const csv = [headers, ...rows]
            .map(row =>
                row.map(value =>
                    `"${String(value ?? "").replace(/"/g, '""')}"`
                ).join(",")
            )
            .join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "orders-report.csv";
        link.click();

        URL.revokeObjectURL(url);

        message.textContent = "CSV report downloaded successfully.";
    } catch (error) {
        console.error(error);
        message.textContent = "Unable to export orders.";
    } finally {
        exportBtn.disabled = false;
    }
});