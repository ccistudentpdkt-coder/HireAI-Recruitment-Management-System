// ==========================================
// HIREAI - SETTINGS MANAGEMENT
// ==========================================

const API_BASE = "http://localhost:8080/api";


// ==========================================
// AUTH TOKEN
// ==========================================

function getToken() {

    return localStorage.getItem("token") ||
           sessionStorage.getItem("token");

}


function getHeaders() {

    const token = getToken();

    return {

        "Content-Type": "application/json",

        ...(token
            ? { "Authorization": `Bearer ${token}` }
            : {})

    };

}


// ==========================================
// USER DATA
// ==========================================

function getStoredUser() {

    try {

        const stored =
            localStorage.getItem("user") ||
            sessionStorage.getItem("user");

        return stored ? JSON.parse(stored) : {};

    } catch {

        return {};

    }

}


let currentUser = getStoredUser();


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
// API RESPONSE
// ==========================================

async function handleResponse(response) {

    if (!response.ok) {

        let message = `Request failed (${response.status})`;

        try {

            const data = await response.json();

            message = data.message || data.error || message;

        } catch {}

        throw new Error(message);

    }

    if (response.status === 204) {
        return null;
    }

    const contentType =
        response.headers.get("content-type") || "";

    return contentType.includes("application/json")
        ? response.json()
        : null;

}


// ==========================================
// SETTINGS NAVIGATION
// ==========================================

const tabs =
    document.querySelectorAll(".settings-tab");

const panels =
    document.querySelectorAll(".settings-panel");


tabs.forEach(tab => {

    tab.addEventListener("click", function() {

        const target = this.dataset.tab;

        tabs.forEach(item =>
            item.classList.remove("active")
        );

        panels.forEach(panel =>
            panel.classList.remove("active")
        );

        this.classList.add("active");

        document.getElementById(target)
            .classList.add("active");

    });

});


// ==========================================
// LOAD PROFILE
// ==========================================

function loadProfile() {

    document.getElementById("fullName").value =
        currentUser.fullName || "";

    document.getElementById("email").value =
        currentUser.email || "";

    document.getElementById("phone").value =
        currentUser.phone || "";

    document.getElementById("role").value =
        currentUser.role || "ADMIN";

    document.getElementById("profileDisplayName").textContent =
        currentUser.fullName || "Admin";

    document.getElementById("topProfileName").textContent =
        currentUser.fullName || "Admin";

    document.getElementById("topProfileRole").textContent =
        currentUser.role || "Administrator";

    document.getElementById("about").value =
        currentUser.about || "";

}


// ==========================================
// SAVE PROFILE
// ==========================================

document.getElementById("profileForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const profileData = {

            fullName:
                document.getElementById("fullName").value.trim(),

            email:
                document.getElementById("email").value.trim(),

            phone:
                document.getElementById("phone").value.trim(),

            about:
                document.getElementById("about").value.trim()

        };


        if (!profileData.fullName || !profileData.email) {

            showToast("Name and email are required", true);

            return;

        }


        currentUser = { ...currentUser, ...profileData };
        saveUserLocally();
        loadProfile();
        showToast("Profile saved in this browser. The supplied backend has no profile-update API.");

    });


// ==========================================
// UPDATE LOCAL USER DATA
// ==========================================

function saveUserLocally() {

    const user = JSON.stringify(currentUser);

    if (localStorage.getItem("user")) {

        localStorage.setItem("user", user);

    } else {

        sessionStorage.setItem("user", user);

    }

}


// ==========================================
// ACCOUNT SETTINGS
// ==========================================

function loadAccountSettings() {

    const saved = getSavedSettings();

    document.getElementById("emailUpdates").checked =
        saved.emailUpdates ?? true;

    document.getElementById("autoSave").checked =
        saved.autoSave ?? true;

}


document.getElementById("saveAccount")
    .addEventListener("click", async function() {

        const settings = getSavedSettings();

        settings.emailUpdates =
            document.getElementById("emailUpdates").checked;

        settings.autoSave =
            document.getElementById("autoSave").checked;

        try {

            await saveSettings(settings);

            showToast("Account settings saved!");

        } catch (error) {

            showToast(error.message, true);

        }

    });


// ==========================================
// CHANGE PASSWORD
// ==========================================

document.getElementById("passwordForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const currentPassword =
            document.getElementById("currentPassword").value;

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;


        if (newPassword.length < 8) {

            showToast(
                "New password must contain at least 8 characters",
                true
            );

            return;

        }


        if (newPassword !== confirmPassword) {

            showToast("Passwords do not match", true);

            return;

        }


        if (currentPassword === newPassword) {

            showToast(
                "New password must be different",
                true
            );

            return;

        }


        showToast("Password change is not available: the supplied Spring Boot backend has no password-change endpoint.", true);

    });


// ==========================================
// NOTIFICATION PREFERENCES
// ==========================================

function loadNotificationSettings() {

    const saved = getSavedSettings();

    document.getElementById("applicationAlerts").checked =
        saved.applicationAlerts ?? true;

    document.getElementById("interviewAlerts").checked =
        saved.interviewAlerts ?? true;

    document.getElementById("systemAlerts").checked =
        saved.systemAlerts ?? true;

    document.getElementById("marketingAlerts").checked =
        saved.marketingAlerts ?? false;

}


document.getElementById("saveNotifications")
    .addEventListener("click", async function() {

        const settings = getSavedSettings();

        settings.applicationAlerts =
            document.getElementById("applicationAlerts").checked;

        settings.interviewAlerts =
            document.getElementById("interviewAlerts").checked;

        settings.systemAlerts =
            document.getElementById("systemAlerts").checked;

        settings.marketingAlerts =
            document.getElementById("marketingAlerts").checked;


        try {

            await saveSettings(settings);

            showToast("Notification preferences saved!");

        } catch (error) {

            showToast(error.message, true);

        }

    });


// ==========================================
// APPEARANCE SETTINGS
// ==========================================

let selectedTheme = "dark";


function loadAppearance() {

    const saved = getSavedSettings();

    selectedTheme = saved.theme || "dark";

    document.body.classList.toggle(
        "light-theme",
        selectedTheme === "light"
    );

    document.querySelectorAll(".theme-card")
        .forEach(card => {

            card.classList.toggle(
                "active",
                card.dataset.theme === selectedTheme
            );

        });

    document.getElementById("compactLayout").checked =
        saved.compactLayout ?? false;

}


document.querySelectorAll(".theme-card")
    .forEach(card => {

        card.addEventListener("click", function() {

            selectedTheme = this.dataset.theme;

            document.querySelectorAll(".theme-card")
                .forEach(item =>
                    item.classList.remove("active")
                );

            this.classList.add("active");

            document.body.classList.toggle(
                "light-theme",
                selectedTheme === "light"
            );

        });

    });


// ==========================================
// SAVE APPEARANCE
// ==========================================

document.getElementById("saveAppearance")
    .addEventListener("click", async function() {

        const settings = getSavedSettings();

        settings.theme = selectedTheme;

        settings.compactLayout =
            document.getElementById("compactLayout").checked;


        try {

            await saveSettings(settings);

            showToast("Appearance settings saved!");

        } catch (error) {

            showToast(error.message, true);

        }

    });


// ==========================================
// GET SAVED SETTINGS
// ==========================================

function getSavedSettings() {

    try {

        return JSON.parse(
            localStorage.getItem("hireaiSettings") || "{}"
        );

    } catch {

        return {};

    }

}


// ==========================================
// SAVE SETTINGS
// ==========================================

async function saveSettings(settings) {

    const previous = getSavedSettings();

    const updated = {

        ...previous,

        ...settings

    };


    localStorage.setItem(
        "hireaiSettings",
        JSON.stringify(updated)
    );

    /*
       Optional backend integration.

       Enable this request only after implementing
       PUT /api/users/preferences in Spring Boot.
    */

    // await fetch(`${API_BASE}/users/preferences`, {
    //     method: "PUT",
    //     headers: getHeaders(),
    //     body: JSON.stringify(updated)
    // });

}


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    const confirmed = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmed) return;


    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("role");

    window.location.href = "login.html";

}


document.getElementById("logoutBtn")
    .addEventListener("click", function(event) {

        event.preventDefault();

        logout();

    });


document.getElementById("logoutAction")
    .addEventListener("click", logout);


// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    loadProfile();

    loadAccountSettings();

    loadNotificationSettings();

    loadAppearance();

});