const API_URL = "http://localhost:8080/api/candidate";

let candidates = [];


// ====================================
// AUTHORIZATION
// ====================================

function getAuthHeaders(json = true) {

    const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

    const headers = {};

    if (json) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;

}


// ====================================
// MESSAGE
// ====================================

function showMessage(message, color = "#00d5ff") {

    const element = document.getElementById("candidateMessage");

    element.textContent = message;

    element.style.color = color;

}


// ====================================
// LOAD CANDIDATES
// ====================================

async function loadCandidates() {

    const grid = document.getElementById("candidateGrid");

    grid.innerHTML = `
        <div class="loading-card">
            <i class="fa-solid fa-spinner fa-spin"></i>
            Loading candidates...
        </div>
    `;

    try {

        const response = await fetch(`${API_URL}/all`, {

            method: "GET",

            headers: getAuthHeaders(false)

        });

        if (!response.ok) {

            throw new Error(
                `Unable to load candidates (${response.status})`
            );

        }

        const data = await response.json();

        // Support either an array or a Spring Page response.

        candidates = Array.isArray(data)
            ? data
            : (Array.isArray(data.content) ? data.content : []);

        displayCandidates(candidates);

        updateStatistics(candidates);

        showMessage(
            `${candidates.length} candidate profile(s) loaded.`,
            "#79efbd"
        );

    } catch (error) {

        console.error(error);

        candidates = [];

        grid.innerHTML = `
            <div class="empty-card">
                <i class="fa-solid fa-triangle-exclamation"></i>
                Unable to load candidates.
                <br><br>
                Check Spring Boot server and API endpoint.
            </div>
        `;

        updateStatistics([]);

        showMessage(error.message, "#ff8294");

    }

}


// ====================================
// DISPLAY CANDIDATES
// ====================================

function displayCandidates(data) {

    const grid = document.getElementById("candidateGrid");

    grid.replaceChildren();

    if (!data || data.length === 0) {

        grid.innerHTML = `
            <div class="empty-card">
                <i class="fa-solid fa-users"></i>
                No candidates found.
                <br><br>
                Add a new candidate to get started.
            </div>
        `;

        return;

    }

    data.forEach((candidate, index) => {

        const id = candidate.id ?? candidate.candidateId;

        const name = candidate.fullName || "Unknown Candidate";

        const email = candidate.email || "No email";

        const phone = candidate.phone || "Not available";

        const experience = Number(candidate.experienceYears ?? 0);

        const education = candidate.education || "Not specified";

        const location = candidate.location || "Not specified";

        const skills = parseSkills(candidate.skills);

        const initials = name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("");

        const card = document.createElement("article");

        card.className = "candidate-card";

        card.style.animationDelay = `${index * 0.07}s`;

        // Build card safely using textContent.

        const top = document.createElement("div");
        top.className = "candidate-card-top";

        const avatar = document.createElement("div");
        avatar.className = "candidate-avatar";
        avatar.textContent = initials || "C";

        const status = document.createElement("span");
        status.className = "candidate-status";
        status.textContent = experience > 0 ? "Experienced" : "Fresher";

        top.append(avatar, status);

        const nameElement = document.createElement("h3");
        nameElement.className = "candidate-name";
        nameElement.textContent = name;

        const emailElement = document.createElement("p");
        emailElement.className = "candidate-email";
        emailElement.textContent = email;

        const info = document.createElement("div");
        info.className = "candidate-info";

        info.append(
            createInfoRow("fa-phone", phone),
            createInfoRow("fa-graduation-cap", education),
            createInfoRow("fa-location-dot", location),
            createInfoRow("fa-briefcase", `${experience} Years Experience`)
        );

        const skillList = document.createElement("div");
        skillList.className = "skill-list";

        skills.slice(0, 5).forEach(skill => {

            const tag = document.createElement("span");

            tag.className = "skill-tag";

            tag.textContent = skill;

            skillList.appendChild(tag);

        });

        if (skills.length > 5) {

            const more = document.createElement("span");

            more.className = "skill-tag";

            more.textContent = `+${skills.length - 5} more`;

            skillList.appendChild(more);

        }

        const actions = document.createElement("div");

        actions.className = "candidate-card-actions";

        const viewButton = document.createElement("button");

        viewButton.className = "view-btn";

        viewButton.innerHTML =
            '<i class="fa-solid fa-eye"></i> View Profile';

        viewButton.addEventListener("click", () => {

            viewCandidate(id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.innerHTML =
            '<i class="fa-solid fa-trash"></i> Delete';

        deleteButton.addEventListener("click", () => {

            deleteCandidate(id);

        });

        actions.append(viewButton, deleteButton);

        card.append(
            top,
            nameElement,
            emailElement,
            info,
            skillList,
            actions
        );

        grid.appendChild(card);

    });

    activate3DEffect();

}


// ====================================
// CREATE INFO ROW
// ====================================

function createInfoRow(icon, value) {

    const row = document.createElement("div");

    const iconElement = document.createElement("i");

    iconElement.className = `fa-solid ${icon}`;

    const text = document.createElement("span");

    text.textContent = value;

    row.append(iconElement, text);

    return row;

}


// ====================================
// PARSE SKILLS
// ====================================

function parseSkills(value) {

    if (Array.isArray(value)) {

        return value.map(skill => String(skill).trim()).filter(Boolean);

    }

    if (typeof value === "string") {

        return value
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean);

    }

    return [];

}


// ====================================
// ANIMATED STATISTICS
// ====================================

function animateValue(element, target) {

    const duration = 900;

    const start = performance.now();

    function update(now) {

        const progress = Math.min((now - start) / duration, 1);

        const eased = 1 - Math.pow(1 - progress, 3);

        const value = Math.round(target * eased);

        element.textContent = value.toLocaleString();

        if (progress < 1) {

            requestAnimationFrame(update);

        }

    }

    requestAnimationFrame(update);

}


function updateStatistics(data) {

    const total = data.length;

    const freshers = data.filter(candidate =>
        Number(candidate.experienceYears ?? 0) === 0
    ).length;

    const experienced = data.filter(candidate =>
        Number(candidate.experienceYears ?? 0) > 0
    ).length;

    const skilled = data.filter(candidate =>
        parseSkills(candidate.skills).length > 0
    ).length;

    animateValue(
        document.getElementById("totalCandidates"),
        total
    );

    animateValue(
        document.getElementById("freshersCount"),
        freshers
    );

    animateValue(
        document.getElementById("experiencedCount"),
        experienced
    );

    animateValue(
        document.getElementById("skilledCount"),
        skilled
    );

}


// ====================================
// ADD CANDIDATE MODAL
// ====================================

const candidateModal = document.getElementById("candidateModal");

function openCandidateModal() {

    candidateModal.classList.add("show");

    document.body.style.overflow = "hidden";

}

function closeCandidateModal() {

    candidateModal.classList.remove("show");

    document.body.style.overflow = "";

}

document.getElementById("openAddModal").addEventListener(
    "click",
    openCandidateModal
);

document.getElementById("closeAddModal").addEventListener(
    "click",
    closeCandidateModal
);

document.getElementById("cancelCandidate").addEventListener(
    "click",
    closeCandidateModal
);


// ====================================
// ADD CANDIDATE
// ====================================

document.getElementById("candidateForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const button = document.getElementById("saveCandidate");

        const candidate = {

            fullName: document.getElementById("candidateName").value.trim(),

            email: document.getElementById("candidateEmail").value.trim(),

            phone: document.getElementById("candidatePhone").value.trim(),

            experienceYears: Number(
                document.getElementById("candidateExperience").value
            ),

            education: document.getElementById("candidateEducation").value.trim(),

            location: document.getElementById("candidateLocation").value.trim(),

            skills: document.getElementById("candidateSkills").value.trim(),

            password: document.getElementById("candidatePassword").value

        };


        if (!candidate.fullName || !candidate.email ||
            !candidate.phone || !candidate.password) {

            showMessage("Please fill all required fields.", "#ff8294");

            return;

        }

        if (!/^[0-9]{10}$/.test(candidate.phone)) {

            showMessage("Enter a valid 10-digit phone number.", "#ff8294");

            return;

        }

        if (candidate.experienceYears < 0 ||
            candidate.experienceYears > 60) {

            showMessage("Enter a valid experience value.", "#ff8294");

            return;

        }

        button.disabled = true;

        button.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

        try {

            const response = await fetch(`${API_URL}/register`, {

                method: "POST",

                headers: getAuthHeaders(),

                body: JSON.stringify(candidate)

            });

            if (!response.ok) {

                const errorText = await response.text();

                throw new Error(
                    errorText || `Registration failed (${response.status})`
                );

            }

            showMessage(
                "Candidate added successfully!",
                "#79efbd"
            );

            document.getElementById("candidateForm").reset();

            closeCandidateModal();

            await loadCandidates();

        } catch (error) {

            console.error(error);

            showMessage(
                error.message || "Unable to add candidate.",
                "#ff8294"
            );

        } finally {

            button.disabled = false;

            button.innerHTML =
                '<i class="fa-solid fa-user-plus"></i> Save Candidate';

        }

    }
);


// ====================================
// VIEW CANDIDATE
// ====================================

const viewModal = document.getElementById("viewModal");

function viewCandidate(id) {

    const candidate = candidates.find(item =>
        String(item.id ?? item.candidateId) === String(id)
    );

    if (!candidate) {

        showMessage("Candidate not found.", "#ff8294");

        return;

    }

    const details = document.getElementById("candidateDetails");

    details.replaceChildren();

    const skills = parseSkills(candidate.skills);

    const fields = [

        ["Full Name", candidate.fullName],

        ["Email", candidate.email],

        ["Phone", candidate.phone],

        ["Education", candidate.education],

        ["Experience", `${candidate.experienceYears ?? 0} Years`],

        ["Location", candidate.location],

        ["Skills", skills.join(", ") || "Not specified"]

    ];

    const container = document.createElement("div");

    container.className = "profile-details";

    fields.forEach(([label, value]) => {

        const item = document.createElement("div");

        item.className = "profile-detail";

        const title = document.createElement("strong");

        title.textContent = label;

        const content = document.createElement("span");

        content.textContent = value || "Not specified";

        item.append(title, content);

        container.appendChild(item);

    });

    details.appendChild(container);

    viewModal.classList.add("show");

    document.body.style.overflow = "hidden";

}


function closeViewModal() {

    viewModal.classList.remove("show");

    document.body.style.overflow = "";

}

document.getElementById("closeViewModal").addEventListener(
    "click",
    closeViewModal
);


// ====================================
// DELETE CANDIDATE
// ====================================

async function deleteCandidate(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this candidate?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(`${API_URL}/delete/${encodeURIComponent(id)}`, {

            method: "DELETE",

            headers: getAuthHeaders(false)

        });

        if (!response.ok) {

            throw new Error(
                `Unable to delete candidate (${response.status})`
            );

        }

        showMessage(
            "Candidate deleted successfully!",
            "#79efbd"
        );

        await loadCandidates();

    } catch (error) {

        console.error(error);

        showMessage(
            error.message || "Candidate deletion failed.",
            "#ff8294"
        );

    }

}


// ====================================
// SEARCH CANDIDATES
// ====================================

document.getElementById("searchCandidate").addEventListener(
    "input",
    function() {

        const keyword = this.value.toLowerCase().trim();

        const filtered = candidates.filter(candidate => {

            const searchable = [

                candidate.fullName,

                candidate.email,

                candidate.phone,

                candidate.skills,

                candidate.education,

                candidate.location

            ].join(" ").toLowerCase();

            return searchable.includes(keyword);

        });

        displayCandidates(filtered);

    }
);


// ====================================
// REFRESH
// ====================================

document.getElementById("refreshCandidates").addEventListener(
    "click",
    loadCandidates
);


// ====================================
// 3D CARD ANIMATION
// ====================================

function activate3DEffect() {

    const cards = document.querySelectorAll(".candidate-card");

    cards.forEach(card => {

        card.addEventListener("mousemove", event => {

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;

            const y = event.clientY - rect.top;

            const rotateX = (rect.height / 2 - y) / 25;

            const rotateY = (x - rect.width / 2) / 25;

            card.style.transform =
                `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;

        });

        card.addEventListener("mouseleave", () => {

            card.style.transform =
                "perspective(900px) rotateX(0deg) rotateY(0deg)";

        });

    });

}


// ====================================
// SIDEBAR
// ====================================

document.getElementById("sidebarToggle").addEventListener(
    "click",
    () => {

        document.getElementById("sidebar").classList.toggle("open");

    }
);


// ====================================
// USER INFORMATION
// ====================================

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

        console.error("Unable to read user details.");

    }

}


// ====================================
// LOGOUT
// ====================================

document.getElementById("logoutBtn").addEventListener(
    "click",
    function(event) {

        event.preventDefault();

        if (!confirm("Are you sure you want to logout?")) return;

        localStorage.removeItem("token");

        localStorage.removeItem("role");

        localStorage.removeItem("user");

        sessionStorage.removeItem("token");

        sessionStorage.removeItem("role");

        sessionStorage.removeItem("user");

        window.location.href = "login.html";

    }
);


// ====================================
// MODAL BACKDROP CLOSE
// ====================================

[candidateModal, viewModal].forEach(modal => {

    modal.addEventListener("click", event => {

        if (event.target === modal) {

            modal.classList.remove("show");

            document.body.style.overflow = "";

        }

    });

});


// ====================================
// INITIALIZE
// ====================================

document.addEventListener("DOMContentLoaded", () => {

    loadUserInformation();

    loadCandidates();

});