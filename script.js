const API_URL = "http://localhost:8080";

// DOM ELEMENTS

const authCard = document.querySelectorAll(".tilt-card");


// 1. 3D MOUSE TILT EFFECT

authCard.forEach(card => {

    card.addEventListener("mousemove", event => {

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (centerY - y) / 15;
        const rotateY = (x - centerX) / 15;

        card.style.transform =
            `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;

    });

    card.addEventListener("mouseleave", () => {

        card.style.transform =
            "perspective(800px) rotateX(0deg) rotateY(0deg)";

    });

});


// 2. SIDEBAR TOGGLE

const sidebar = document.getElementById("sidebar");

document.getElementById("sidebarToggle").addEventListener("click", () => {

    sidebar.classList.toggle("open");

});


// 3. ANIMATED COUNTER

function animateCounter(element, target) {

    let current = 0;

    const duration = 1200;

    const steps = 40;

    const increment = target / steps;

    const interval = duration / steps;

    const timer = setInterval(() => {

        current += increment;

        if (current >= target) {

            current = target;

            clearInterval(timer);

        }

        element.textContent = Math.floor(current).toLocaleString();

    }, interval);

}


// 4. UPDATE DASHBOARD

function updateDashboard(data) {

    const values = {

        totalCandidates: data.totalCandidates ?? 0,

        totalRecruiters: data.totalRecruiters ?? 0,

        activeJobs: data.activeJobs ?? 0,

        totalApplications: data.totalApplications ?? 0,

        totalInterviews: data.totalInterviews ?? 0,

        totalNotifications: data.totalNotifications ?? 0

    };

    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {

            animateCounter(element, Number(value));

        }

    });

}


// 5. LOAD DASHBOARD DATA FROM SPRING BOOT

async function loadDashboard() {

    try {

        const token =
            localStorage.getItem("token") ||
            sessionStorage.getItem("token");

        const headers = {};

        if (token) {

            headers["Authorization"] = `Bearer ${token}`;

        }

        const response = await fetch(
            `${API_URL}/api/dashboard/overview`,
            { headers }
        );

        if (!response.ok) {

            throw new Error("Dashboard API failed: " + response.status);

        }

        const data = await response.json();

        updateDashboard(data);

    } catch (error) {

        console.error("Dashboard loading error:", error);

        // Demo values when backend is unavailable.

        // Replace with real API data after backend integration.

        updateDashboard({

            totalCandidates: 120,

            totalRecruiters: 25,

            activeJobs: 48,

            totalApplications: 350,

            totalInterviews: 65,

            totalNotifications: 90

        });

    }

}


// 6. USER INFORMATION

function loadUserInformation() {

    const storedUser =
        localStorage.getItem("user") ||
        sessionStorage.getItem("user");

    if (!storedUser) return;

    try {

        const user = JSON.parse(storedUser);

        document.getElementById("userName").textContent =
            user.fullName || "Admin User";

    } catch (error) {

        console.error("Invalid user information");

    }

}


// 7. LOGOUT

document.getElementById("logoutBtn").addEventListener("click", event => {

    event.preventDefault();

    const confirmLogout = confirm("Are you sure you want to logout?");

    if (confirmLogout) {

        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("role");
        sessionStorage.removeItem("user");

        window.location.href = "login.html";

    }

});


// 8. INITIALIZE DASHBOARD

document.addEventListener("DOMContentLoaded", () => {

    loadUserInformation();

    loadDashboard();

});