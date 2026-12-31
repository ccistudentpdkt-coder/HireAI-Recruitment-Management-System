const API_URL = "http://localhost:8080/api/recruiter";

let recruiters = [];

function getAuthHeaders(includeJson = true) {

    const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

    const headers = {};

    if (includeJson) {
        headers["Content-Type"] = "application/json";
    }

    if (token && token !== "undefined") {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
}


// LOAD RECRUITERS

async function loadRecruiters() {

    const container = document.getElementById("recruiterContainer");

    container.innerHTML = `
        <div class="loading-card">
            <i class="bi bi-arrow-repeat"></i>
            Loading recruiters...
        </div>
    `;

    try {

        const response = await fetch(`${API_URL}/all`, {
            method: "GET",
            headers: getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        recruiters = Array.isArray(data)
            ? data
            : (data.content || data.recruiters || []);

        displayRecruiters(recruiters);
        updateStatistics();

    } catch (error) {

        console.error("Recruiter loading error:", error);

        container.innerHTML = `
            <div class="empty-card">
                <i class="bi bi-exclamation-circle"></i>
                <h3>Unable to load recruiters</h3>
                <p>Check whether Spring Boot is running and the API URL is correct.</p>
                <button class="refresh-btn" onclick="loadRecruiters()">
                    Try Again
                </button>
            </div>
        `;
    }
}


// DISPLAY RECRUITERS

function displayRecruiters(list) {

    const container = document.getElementById("recruiterContainer");

    document.getElementById("recruiterCount").textContent =
        `${list.length} Recruiters`;

    if (list.length === 0) {

        container.innerHTML = `
            <div class="empty-card">
                <i class="bi bi-people" style="font-size:35px"></i>
                <h3>No Recruiters Found</h3>
                <p>Add your first recruiter to get started.</p>
            </div>
        `;

        return;
    }

    container.innerHTML = "";

    list.forEach(recruiter => {

        const id = recruiter.id ?? recruiter.recruiterId;
        const name = recruiter.fullName || recruiter.name || "Unknown Recruiter";
        const company = recruiter.companyName || "Company not specified";
        const designation = recruiter.designation || "Recruiter";

        const card = document.createElement("article");
        card.className = "recruiter-card";

        const avatar = document.createElement("div");
        avatar.className = "recruiter-avatar";
        avatar.textContent = name.charAt(0).toUpperCase();

        const heading = document.createElement("h3");
        heading.textContent = name;

        const role = document.createElement("p");
        role.className = "designation";
        role.textContent = designation;

        const info = document.createElement("div");
        info.className = "recruiter-info";

        const details = [
            ["bi-building", company],
            ["bi-envelope", recruiter.email || "Not available"],
            ["bi-telephone", recruiter.phone || "Not available"],
            ["bi-geo-alt", recruiter.location || "Not available"]
        ];

        details.forEach(([icon, value]) => {

            const p = document.createElement("p");
            const i = document.createElement("i");

            i.className = `bi ${icon}`;

            p.appendChild(i);
            p.appendChild(document.createTextNode(value));

            info.appendChild(p);
        });

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const viewButton = createButton("bi-eye", "View", () => {
            viewRecruiter(id);
        });

        const editButton = createButton("bi-pencil", "Edit", () => {
            editRecruiter(id);
        });

        const deleteButton = createButton(
            "bi-trash",
            "Delete",
            () => deleteRecruiter(id)
        );

        deleteButton.classList.add("delete-btn");

        actions.append(viewButton, editButton, deleteButton);

        card.append(avatar, heading, role, info, actions);

        container.appendChild(card);

        // 3D MOUSE EFFECT

        card.addEventListener("mousemove", event => {

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const rotateY = ((x / rect.width) - 0.5) * 8;
            const rotateX = ((y / rect.height) - 0.5) * -8;

            card.style.transform =
                `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });

    });
}


function createButton(icon, label, callback) {

    const button = document.createElement("button");

    const i = document.createElement("i");
    i.className = `bi ${icon}`;

    button.append(i, document.createTextNode(" " + label));

    button.addEventListener("click", callback);

    return button;
}


// STATISTICS

function updateStatistics() {

    const total = recruiters.length;

    const companies = new Set(
        recruiters
            .map(r => (r.companyName || "").trim().toLowerCase())
            .filter(Boolean)
    ).size;

    const active = recruiters.filter(r =>
        String(r.status || "").toUpperCase() === "ACTIVE"
    ).length;

    const newRecruiters = recruiters.filter(r => {

        const date = r.createdAt || r.registrationDate;

        if (!date) return false;

        const created = new Date(date);

        if (Number.isNaN(created.getTime())) return false;

        const days = (Date.now() - created.getTime()) /
            (1000 * 60 * 60 * 24);

        return days <= 30;

    }).length;

    animateNumber("totalRecruiters", total);
    animateNumber("totalCompanies", companies);
    animateNumber("activeRecruiters", active);
    animateNumber("newRecruiters", newRecruiters);
}


function animateNumber(id, target) {

    const element = document.getElementById(id);

    const duration = 700;
    const startTime = performance.now();

    function update(currentTime) {

        const progress = Math.min(
            (currentTime - startTime) / duration,
            1
        );

        element.textContent = Math.floor(target * progress);

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}


// SEARCH

function searchRecruiters() {

    const search = document
        .getElementById("searchRecruiter")
        .value
        .toLowerCase()
        .trim();

    const filtered = recruiters.filter(r => {

        const values = [
            r.fullName,
            r.name,
            r.email,
            r.companyName,
            r.designation,
            r.location
        ];

        return values.some(value =>
            String(value || "").toLowerCase().includes(search)
        );
    });

    displayRecruiters(filtered);
}


// OPEN ADD FORM

function openRecruiterForm() {

    document.getElementById("recruiterForm").reset();

    document.getElementById("recruiterId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add New Recruiter";

    document.getElementById("passwordGroup").style.display = "block";

    document.getElementById("password").required = true;

    document.getElementById("formMessage").textContent = "";

    document.getElementById("recruiterModal").classList.add("active");
}


function closeRecruiterForm() {

    document.getElementById("recruiterModal").classList.remove("active");
}


// SAVE / UPDATE RECRUITER

document.getElementById("recruiterForm")
    .addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = document.getElementById("recruiterId").value;

    const recruiter = {

        fullName: document.getElementById("fullName").value.trim(),

        email: document.getElementById("email").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        companyName: document.getElementById("companyName").value.trim(),

        designation: document.getElementById("designation").value.trim(),

        companyWebsite: document.getElementById("companyWebsite").value.trim(),

        location: document.getElementById("location").value.trim()

    };

    const password = document.getElementById("password").value;

    if (!id && !password) {
        showFormMessage("Password is required.");
        return;
    }

    if (password) {
        recruiter.password = password;
    }

    const button = document.getElementById("saveButton");

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        const url = id
            ? `${API_URL}/update/${encodeURIComponent(id)}`
            : `${API_URL}/register`;

        const response = await fetch(url, {

            method: id ? "PUT" : "POST",

            headers: getAuthHeaders(),

            body: JSON.stringify(recruiter)

        });

        if (!response.ok) {

            const errorText = await response.text();

            throw new Error(
                errorText || `Request failed: ${response.status}`
            );
        }

        closeRecruiterForm();

        alert(id
            ? "Recruiter updated successfully!"
            : "Recruiter added successfully!"
        );

        await loadRecruiters();

    } catch (error) {

        console.error(error);

        showFormMessage(error.message || "Unable to save recruiter.");

    } finally {

        button.disabled = false;
        button.innerHTML = '<i class="bi bi-check-circle"></i> Save Recruiter';

    }

});


function showFormMessage(message) {

    document.getElementById("formMessage").textContent = message;
}


// VIEW RECRUITER

function viewRecruiter(id) {

    const recruiter = recruiters.find(r =>
        String(r.id ?? r.recruiterId) === String(id)
    );

    if (!recruiter) return;

    const details = document.getElementById("profileDetails");

    details.replaceChildren();

    const wrapper = document.createElement("div");
    wrapper.className = "profile-details";

    const fields = [
        ["Full Name", recruiter.fullName],
        ["Email", recruiter.email],
        ["Phone", recruiter.phone],
        ["Company", recruiter.companyName],
        ["Designation", recruiter.designation],
        ["Website", recruiter.companyWebsite],
        ["Location", recruiter.location],
        ["Status", recruiter.status]
    ];

    fields.forEach(([label, value]) => {

        if (value === undefined || value === null || value === "") return;

        const p = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = label + ": ";

        p.append(
            strong,
            document.createTextNode(String(value))
        );

        wrapper.appendChild(p);
    });

    details.appendChild(wrapper);

    document.getElementById("viewModal").classList.add("active");
}


function closeViewModal() {

    document.getElementById("viewModal").classList.remove("active");
}


// EDIT RECRUITER

function editRecruiter(id) {

    const recruiter = recruiters.find(r =>
        String(r.id ?? r.recruiterId) === String(id)
    );

    if (!recruiter) return;

    document.getElementById("recruiterId").value =
        recruiter.id ?? recruiter.recruiterId;

    document.getElementById("fullName").value =
        recruiter.fullName || "";

    document.getElementById("email").value =
        recruiter.email || "";

    document.getElementById("phone").value =
        recruiter.phone || "";

    document.getElementById("companyName").value =
        recruiter.companyName || "";

    document.getElementById("designation").value =
        recruiter.designation || "";

    document.getElementById("companyWebsite").value =
        recruiter.companyWebsite || "";

    document.getElementById("location").value =
        recruiter.location || "";

    document.getElementById("password").value = "";

    document.getElementById("password").required = false;

    document.getElementById("passwordGroup").style.display = "none";

    document.getElementById("modalTitle").textContent =
        "Edit Recruiter";

    document.getElementById("formMessage").textContent = "";

    document.getElementById("recruiterModal").classList.add("active");
}


// DELETE RECRUITER

async function deleteRecruiter(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this recruiter?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(
            `${API_URL}/delete/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(`Delete failed: ${response.status}`);
        }

        alert("Recruiter deleted successfully!");

        await loadRecruiters();

    } catch (error) {

        console.error(error);

        alert(error.message || "Unable to delete recruiter.");

    }
}


// INITIAL LOAD

document.addEventListener("DOMContentLoaded", loadRecruiters);