// ==========================================
// HIREAI - NOTIFICATION MANAGEMENT
// ==========================================

const API_URL = "http://localhost:8080/api/notifications";

let notifications = [];


// ==========================================
// DOM ELEMENTS
// ==========================================

const notificationGrid =
    document.getElementById("notificationsGrid");

const notificationModal =
    document.getElementById("notificationModal");

const viewModal =
    document.getElementById("viewModal");

const notificationForm =
    document.getElementById("notificationForm");

const searchInput =
    document.getElementById("searchInput");

const statusFilter =
    document.getElementById("statusFilter");

const typeFilter =
    document.getElementById("typeFilter");


// ==========================================
// AUTH HEADERS
// ==========================================

function getHeaders() {

    const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

    return {

        "Content-Type": "application/json",

        ...(token
            ? { "Authorization": `Bearer ${token}` }
            : {})

    };

}


// ==========================================
// HTML ESCAPING
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[character];

    });

}


// ==========================================
// API RESPONSE HANDLER
// ==========================================

async function handleResponse(response) {

    if (!response.ok) {

        let message = `Request failed (${response.status})`;

        try {

            const data = await response.json();

            message = data.message || data.error || message;

        } catch (error) {
            // Keep default error.
        }

        throw new Error(message);

    }

    if (response.status === 204) {
        return null;
    }

    const contentType =
        response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return response.json();
    }

    return null;

}


// ==========================================
// TOAST
// ==========================================

function showToast(message, error = false) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.toggle("error", error);

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// ==========================================
// DATA HELPERS
// ==========================================

function getNotificationId(item) {

    return item.id ?? item.notificationId;

}


function getNotificationType(item) {

    return String(item.notificationType || item.type || "GENERAL").toUpperCase();

}


function isNotificationRead(item) {

    return item.isRead === true ||
           item.read === true ||
           String(item.status || "").toUpperCase() === "READ";

}


function getNotificationStatus(item) {

    return isNotificationRead(item) ? "READ" : "UNREAD";

}


function getNotificationTitle(item) {

    return item.title || item.notificationTitle || "Untitled";

}


function getNotificationMessage(item) {

    return item.message || item.description || "";

}


function getTypeIcon(type) {

    const icons = {

        GENERAL: "bi-bell",

        APPLICATION: "bi-clipboard-check",

        INTERVIEW: "bi-calendar-check",

        SYSTEM: "bi-gear"

    };

    return icons[type] || "bi-bell";

}


function formatType(type) {

    return type.charAt(0) + type.slice(1).toLowerCase();

}


// ==========================================
// LOAD NOTIFICATIONS
// ==========================================

async function loadNotifications() {

    notificationGrid.innerHTML = `

        <div class="loading">

            <i class="bi bi-arrow-repeat"></i>

            Loading notifications...

        </div>

    `;

    try {

        const response = await fetch(`${API_URL}/all`, {

            method: "GET",

            headers: getHeaders()

        });

        const data = await handleResponse(response);

        notifications = Array.isArray(data)
            ? data
            : data?.content || data?.notifications || [];

        renderNotifications();

        updateStatistics();

    } catch (error) {

        console.error("Notification loading error:", error);

        notifications = [];

        updateStatistics();

        notificationGrid.innerHTML = `

            <div class="empty-state">

                <i class="bi bi-exclamation-circle"></i>

                <h3>Unable to Load Notifications</h3>

                <p>${escapeHTML(error.message)}</p>

            </div>

        `;

        showToast(error.message, true);

    }

}


// ==========================================
// RENDER NOTIFICATIONS
// ==========================================

function renderNotifications() {

    const search =
        searchInput.value.trim().toLowerCase();

    const selectedStatus =
        statusFilter.value;

    const selectedType =
        typeFilter.value;


    const filtered = notifications.filter(item => {

        const title =
            getNotificationTitle(item).toLowerCase();

        const message =
            getNotificationMessage(item).toLowerCase();

        const matchesSearch =
            title.includes(search) ||
            message.includes(search);

        const matchesStatus =
            !selectedStatus ||
            getNotificationStatus(item) === selectedStatus;

        const matchesType =
            !selectedType ||
            getNotificationType(item) === selectedType;

        return matchesSearch && matchesStatus && matchesType;

    });


    if (filtered.length === 0) {

        notificationGrid.innerHTML = `

            <div class="empty-state">

                <i class="bi bi-bell-slash"></i>

                <h3>No Notifications Found</h3>

                <p>Try changing your search or filter.</p>

            </div>

        `;

        return;

    }


    notificationGrid.innerHTML = filtered.map(item => {

        const id = getNotificationId(item);

        const title = getNotificationTitle(item);

        const message = getNotificationMessage(item);

        const type = getNotificationType(item);

        const read = isNotificationRead(item);

        const date =
            item.createdAt ||
            item.notificationDate ||
            "Not available";

        const recipient =
            item.recipientName ||
            item.recipientId ||
            "User";


        return `

            <div class="notification-card ${read ? "" : "unread"}">

                <div class="notification-top">

                    <div class="notification-info">

                        <div class="notification-icon icon-${escapeHTML(type)}">

                            <i class="bi ${getTypeIcon(type)}"></i>

                        </div>

                        <div>

                            <h3>
                                ${escapeHTML(title)}
                            </h3>

                            <p>
                                ${escapeHTML(formatType(type))}
                                ·
                                ${escapeHTML(recipient)}
                            </p>

                        </div>

                    </div>


                    <span class="${read ? "read-badge" : "unread-badge"}">

                        ${read ? "READ" : "UNREAD"}

                    </span>

                </div>


                <p class="notification-message">

                    ${escapeHTML(message)}

                </p>


                <div class="notification-meta">

                    <span>
                        <i class="bi bi-clock"></i>
                        ${escapeHTML(date)}
                    </span>

                    <span>
                        ID: #${escapeHTML(id ?? "N/A")}
                    </span>

                </div>


                <div class="notification-actions">

                    <button class="view-action"
                            data-action="view"
                            data-id="${escapeHTML(id)}">

                        <i class="bi bi-eye"></i>
                        View

                    </button>


                    <button class="read-action"
                            data-action="toggle"
                            data-id="${escapeHTML(id)}">

                        <i class="bi bi-envelope-check"></i>

                        ${read ? "Mark Unread" : "Mark Read"}

                    </button>


                    <button class="edit-action"
                            data-action="edit"
                            data-id="${escapeHTML(id)}">

                        <i class="bi bi-pencil"></i>
                        Edit

                    </button>


                    <button class="delete-action"
                            data-action="delete"
                            data-id="${escapeHTML(id)}">

                        <i class="bi bi-trash"></i>
                        Delete

                    </button>

                </div>

            </div>

        `;

    }).join("");

}


// ==========================================
// STATISTICS
// ==========================================

function updateStatistics() {

    const total = notifications.length;

    const read = notifications.filter(item =>
        isNotificationRead(item)
    ).length;

    const unread = total - read;

    const system = notifications.filter(item =>
        getNotificationType(item) === "SYSTEM"
    ).length;


    document.getElementById("totalNotifications").textContent =
        total;

    document.getElementById("readNotifications").textContent =
        read;

    document.getElementById("unreadNotifications").textContent =
        unread;

    document.getElementById("systemNotifications").textContent =
        system;

}


// ==========================================
// OPEN ADD MODAL
// ==========================================

function openAddModal() {

    notificationForm.reset();

    document.getElementById("notificationId").value = "";

    document.getElementById("modalTitle").textContent =
        "Send Notification";

    document.getElementById("submitButton").textContent =
        "Send Notification";

    notificationModal.classList.add("show");

}


// ==========================================
// CLOSE ADD MODAL
// ==========================================

function closeAddModal() {

    notificationModal.classList.remove("show");

}


// ==========================================
// ADD / UPDATE NOTIFICATION
// ==========================================

notificationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const id =
        document.getElementById("notificationId").value;


    const notificationData = {

        recipientId: Number(
            document.getElementById("recipientId").value
        ),

        recipientType:
            document.getElementById("recipientRole").value,

        title:
            document.getElementById("notificationTitle").value.trim(),

        message:
            document.getElementById("notificationMessage").value.trim(),

        notificationType:
            document.getElementById("notificationType").value,
        sendEmail: false

    };


    if (!Number.isInteger(notificationData.recipientId) ||
        notificationData.recipientId <= 0) {

        showToast("Enter a valid recipient ID", true);

        return;

    }


    const button =
        document.getElementById("submitButton");

    button.disabled = true;

    button.textContent = "Saving...";


    try {

        let response;

        if (id) {
            throw new Error("The backend does not provide notification editing. Delete and send a new notification instead.");
        } else {

            response = await fetch(`${API_URL}/send`, {

                method: "POST",

                headers: getHeaders(),

                body: JSON.stringify(notificationData)

            });

        }


        await handleResponse(response);

        closeAddModal();

        showToast(
            id
                ? "Notification updated successfully!"
                : "Notification sent successfully!"
        );

        await loadNotifications();


    } catch (error) {

        console.error(error);

        showToast(error.message, true);

    } finally {

        button.disabled = false;

        button.textContent =
            id ? "Update Notification" : "Send Notification";

    }

});


// ==========================================
// EDIT NOTIFICATION
// ==========================================

function editNotification(id) {

    const item = notifications.find(notification =>
        String(getNotificationId(notification)) === String(id)
    );

    if (!item) {

        showToast("Notification not found", true);

        return;

    }


    document.getElementById("notificationId").value =
        getNotificationId(item);

    document.getElementById("recipientId").value =
        item.recipientId || "";

    document.getElementById("recipientRole").value =
        item.recipientType || "CANDIDATE";

    document.getElementById("notificationTitle").value =
        getNotificationTitle(item);

    document.getElementById("notificationMessage").value =
        getNotificationMessage(item);

    document.getElementById("notificationType").value =
        getNotificationType(item);


    document.getElementById("modalTitle").textContent =
        "Edit Notification";

    document.getElementById("submitButton").textContent =
        "Update Notification";

    notificationModal.classList.add("show");

}


// ==========================================
// VIEW NOTIFICATION
// ==========================================

function viewNotification(id) {

    const item = notifications.find(notification =>
        String(getNotificationId(notification)) === String(id)
    );

    if (!item) {

        showToast("Notification not found", true);

        return;

    }


    const fields = [

        ["Notification ID", getNotificationId(item)],

        ["Title", getNotificationTitle(item)],

        ["Message", getNotificationMessage(item)],

        ["Recipient ID", item.recipientId],

        ["Recipient Role", item.recipientType],

        ["Type", formatType(getNotificationType(item))],

        ["Status", getNotificationStatus(item)],

        ["Created Date", item.createdAt || item.notificationDate]

    ];


    document.getElementById("notificationDetails").innerHTML =
        fields.map(([label, value]) => `

            <div class="detail-row">

                <small>${escapeHTML(label)}</small>

                <p>${escapeHTML(value || "Not available")}</p>

            </div>

        `).join("");


    viewModal.classList.add("show");

}


// ==========================================
// MARK READ / UNREAD
// ==========================================

async function toggleReadStatus(id) {

    const item = notifications.find(notification =>
        String(getNotificationId(notification)) === String(id)
    );

    if (!item) return;


    const newReadStatus = !isNotificationRead(item);


    try {

        const response = await fetch(
            `${API_URL}/read/${encodeURIComponent(id)}`,
            {
                method: "PUT",
                headers: getHeaders()
            }
        );


        await handleResponse(response);

        showToast(
            newReadStatus
                ? "Marked as read"
                : "Marked as unread"
        );

        await loadNotifications();


    } catch (error) {

        console.error(error);

        showToast(error.message, true);

    }

}


// ==========================================
// DELETE NOTIFICATION
// ==========================================

async function deleteNotification(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;


    try {

        const response = await fetch(
            `${API_URL}/delete/${encodeURIComponent(id)}`,
            {

                method: "DELETE",

                headers: getHeaders()

            }
        );


        await handleResponse(response);

        showToast("Notification deleted successfully!");

        await loadNotifications();


    } catch (error) {

        console.error(error);

        showToast(error.message, true);

    }

}


// ==========================================
// CARD BUTTON EVENTS
// ==========================================

notificationGrid.addEventListener("click", function(event) {

    const button =
        event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;


    if (action === "view") {

        viewNotification(id);

    }

    if (action === "edit") {

        editNotification(id);

    }

    if (action === "delete") {

        deleteNotification(id);

    }

    if (action === "toggle") {

        toggleReadStatus(id);

    }

});


// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener("input", renderNotifications);


// ==========================================
// FILTERS
// ==========================================

statusFilter.addEventListener("change", renderNotifications);

typeFilter.addEventListener("change", renderNotifications);


// ==========================================
// CLEAR FILTER
// ==========================================

document.getElementById("clearFilter")
    .addEventListener("click", function() {

        searchInput.value = "";

        statusFilter.value = "";

        typeFilter.value = "";

        renderNotifications();

    });


// ==========================================
// REFRESH
// ==========================================

document.getElementById("refreshBtn")
    .addEventListener("click", loadNotifications);


// ==========================================
// MODAL EVENTS
// ==========================================

document.getElementById("openAddModal")
    .addEventListener("click", openAddModal);

document.getElementById("closeModal")
    .addEventListener("click", closeAddModal);

document.getElementById("cancelModal")
    .addEventListener("click", closeAddModal);

document.getElementById("closeViewModal")
    .addEventListener("click", function() {

        viewModal.classList.remove("show");

    });


notificationModal.addEventListener("click", function(event) {

    if (event.target === notificationModal) {

        closeAddModal();

    }

});


viewModal.addEventListener("click", function(event) {

    if (event.target === viewModal) {

        viewModal.classList.remove("show");

    }

});


// ==========================================
// LOGOUT
// ==========================================

document.getElementById("logoutBtn")
    .addEventListener("click", function() {

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("role");

    });


// ==========================================
// INITIAL LOAD
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    loadNotifications();

});