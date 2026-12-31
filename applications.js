// ======================================
// HIREAI APPLICATION MANAGEMENT
// ======================================

// Backend API URL
const API_URL = "http://localhost:8080/api/applications";

let applications = [];


// ======================================
// DOM ELEMENTS
// ======================================

const applicationGrid =
    document.getElementById("applicationsGrid");

const applicationModal =
    document.getElementById("applicationModal");

const viewModal =
    document.getElementById("viewModal");

const applicationForm =
    document.getElementById("applicationForm");

const searchInput =
    document.getElementById("searchInput");

const statusFilter =
    document.getElementById("statusFilter");


// ======================================
// AUTHORIZATION HEADER
// ======================================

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


// ======================================
// TOAST MESSAGE
// ======================================

function showToast(message, error = false) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.toggle("error", error);

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// ======================================
// API ERROR HANDLING
// ======================================

async function handleResponse(response) {

    if (!response.ok) {

        let message = `Request failed (${response.status})`;

        try {

            const data = await response.json();

            message = data.message || data.error || message;

        } catch (error) {
            // Keep default HTTP error message.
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


// ======================================
// LOAD APPLICATIONS
// ======================================

async function loadApplications() {

    applicationGrid.innerHTML = `
        <div class="loading">
            <i class="bi bi-arrow-repeat"></i>
            Loading applications...
        </div>
    `;

    try {

        const response = await fetch(`${API_URL}/all`, {
            method: "GET",
            headers: getHeaders()
        });

        const data = await handleResponse(response);

        applications = Array.isArray(data)
            ? data
            : data?.content || data?.applications || [];

        renderApplications();

        updateStatistics();

    } catch (error) {

        console.error("Application loading error:", error);

        applications = [];

        updateStatistics();

        applicationGrid.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-exclamation-circle"></i>
                <h3>Unable to Load Applications</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;

        showToast(error.message, true);

    }

}


// ======================================
// SAFE HTML ESCAPING
// ======================================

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


// ======================================
// NORMALIZE APPLICATION DATA
// ======================================

function getApplicationId(application) {

    return application.id ?? application.applicationId;

}

function getCandidateName(application) {

    return application.candidateName ||
           application.candidate?.fullName ||
           `Candidate #${application.candidateId ?? "N/A"}`;

}

function getJobTitle(application) {

    return application.jobTitle ||
           application.job?.title ||
           `Job #${application.jobId ?? "N/A"}`;

}

function getStatus(application) {

    return String(
        application.status || "PENDING"
    ).toUpperCase();

}

function formatStatus(status) {

    const labels = {

        PENDING: "Pending",

        UNDER_REVIEW: "Under Review",

        SHORTLISTED: "Shortlisted",

        INTERVIEW_SCHEDULED: "Interview Scheduled",

        SELECTED: "Selected",

        REJECTED: "Rejected"

    };

    return labels[status] || status.replaceAll("_", " ");

}


// ======================================
// RENDER APPLICATIONS
// ======================================

function renderApplications() {

    const searchText =
        searchInput.value.trim().toLowerCase();

    const selectedStatus =
        statusFilter.value;

    const filtered = applications.filter(application => {

        const candidateName =
            getCandidateName(application).toLowerCase();

        const jobTitle =
            getJobTitle(application).toLowerCase();

        const email =
            String(application.candidateEmail ||
                   application.email ||
                   application.candidate?.email ||
                   "").toLowerCase();

        const matchesSearch =
            candidateName.includes(searchText) ||
            jobTitle.includes(searchText) ||
            email.includes(searchText);

        const matchesStatus =
            !selectedStatus ||
            getStatus(application) === selectedStatus;

        return matchesSearch && matchesStatus;

    });


    if (filtered.length === 0) {

        applicationGrid.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-folder2-open"></i>
                <h3>No Applications Found</h3>
                <p>Try changing your search or filter.</p>
            </div>
        `;

        return;

    }


    applicationGrid.innerHTML = filtered.map(application => {

        const id = getApplicationId(application);

        const candidateName = getCandidateName(application);

        const jobTitle = getJobTitle(application);

        const status = getStatus(application);

        const date =
            application.appliedDate ||
            application.createdAt ||
            application.applicationDate ||
            "Not available";

        const email =
            application.candidateEmail ||
            application.email ||
            application.candidate?.email ||
            "Not available";

        const initial =
            candidateName.charAt(0).toUpperCase();

        return `

            <div class="application-card">

                <div class="card-top">

                    <div class="candidate-info">

                        <div class="candidate-avatar">
                            ${escapeHTML(initial)}
                        </div>

                        <div>

                            <h3>
                                ${escapeHTML(candidateName)}
                            </h3>

                            <p>
                                ${escapeHTML(email)}
                            </p>

                        </div>

                    </div>

                    <span class="status status-${escapeHTML(status)}">
                        ${escapeHTML(formatStatus(status))}
                    </span>

                </div>


                <div class="card-divider"></div>


                <div class="application-meta">

                    <div class="meta-item">

                        <small>Applied Position</small>

                        <p>
                            ${escapeHTML(jobTitle)}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Application ID</small>

                        <p>
                            #${escapeHTML(id ?? "N/A")}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Candidate ID</small>

                        <p>
                            ${escapeHTML(application.candidateId ??
                                application.candidate?.id ?? "N/A")}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Applied Date</small>

                        <p>
                            ${escapeHTML(date)}
                        </p>

                    </div>

                </div>


                <div class="card-actions">

                    <button class="view-action"
                            data-action="view"
                            data-id="${escapeHTML(id)}">

                        <i class="bi bi-eye"></i>
                        View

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


// ======================================
// UPDATE STATISTICS
// ======================================

function updateStatistics() {

    const total = applications.length;

    const pending = applications.filter(application =>
        getStatus(application) === "PENDING"
    ).length;

    const shortlisted = applications.filter(application =>
        getStatus(application) === "SHORTLISTED"
    ).length;

    const rejected = applications.filter(application =>
        getStatus(application) === "REJECTED"
    ).length;


    document.getElementById("totalApplications").textContent =
        total;

    document.getElementById("pendingApplications").textContent =
        pending;

    document.getElementById("shortlistedApplications").textContent =
        shortlisted;

    document.getElementById("rejectedApplications").textContent =
        rejected;

}


// ======================================
// OPEN ADD MODAL
// ======================================

function openAddModal() {

    applicationForm.reset();

    document.getElementById("applicationId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add Application";

    document.getElementById("submitButton").textContent =
        "Save Application";

    applicationModal.classList.add("show");

}


// ======================================
// CLOSE ADD MODAL
// ======================================

function closeAddModal() {

    applicationModal.classList.remove("show");

}


// ======================================
// ADD / UPDATE APPLICATION
// ======================================

applicationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const id =
        document.getElementById("applicationId").value;

    const applicationData = {

        candidateId: Number(
            document.getElementById("candidateId").value
        ),

        jobId: Number(
            document.getElementById("jobId").value
        ),

        status:
            document.getElementById("applicationStatus").value,

        coverLetter:
            document.getElementById("coverLetter").value.trim()

    };


    if (!Number.isInteger(applicationData.candidateId) ||
        applicationData.candidateId <= 0 ||
        !Number.isInteger(applicationData.jobId) ||
        applicationData.jobId <= 0) {

        showToast("Enter valid Candidate ID and Job ID", true);

        return;

    }


    const button =
        document.getElementById("submitButton");

    button.disabled = true;

    button.textContent = "Saving...";


    try {

        let response;

        if (id) {

            // Update application
            // Assumes PUT /api/applications/{id}

            response = await fetch(`${API_URL}/status/${encodeURIComponent(id)}?status=${encodeURIComponent(applicationData.status)}`, {

                method: "PUT",

                headers: getHeaders()

            });

        } else {

            // Create application

            response = await fetch(`${API_URL}/apply`, {

                method: "POST",

                headers: getHeaders(),

                body: JSON.stringify(applicationData)

            });

        }


        await handleResponse(response);

        closeAddModal();

        showToast(
            id
                ? "Application updated successfully!"
                : "Application added successfully!"
        );

        await loadApplications();


    } catch (error) {

        console.error(error);

        showToast(error.message, true);

    } finally {

        button.disabled = false;

        button.textContent =
            id ? "Update Application" : "Save Application";

    }

});


// ======================================
// EDIT APPLICATION
// ======================================

function editApplication(id) {

    const application = applications.find(item =>
        String(getApplicationId(item)) === String(id)
    );

    if (!application) {

        showToast("Application not found", true);

        return;

    }


    document.getElementById("applicationId").value =
        getApplicationId(application);

    document.getElementById("candidateId").value =
        application.candidateId ??
        application.candidate?.id ?? "";

    document.getElementById("jobId").value =
        application.jobId ??
        application.job?.id ?? "";

    document.getElementById("applicationStatus").value =
        getStatus(application);

    document.getElementById("coverLetter").value =
        application.coverLetter || "";


    document.getElementById("modalTitle").textContent =
        "Update Application";

    document.getElementById("submitButton").textContent =
        "Update Application";

    applicationModal.classList.add("show");

}


// ======================================
// VIEW APPLICATION
// ======================================

function viewApplication(id) {

    const application = applications.find(item =>
        String(getApplicationId(item)) === String(id)
    );

    if (!application) {

        showToast("Application not found", true);

        return;

    }


    const details =
        document.getElementById("applicationDetails");


    const fields = [

        ["Application ID", getApplicationId(application)],

        ["Candidate Name", getCandidateName(application)],

        ["Candidate Email",
            application.candidateEmail ||
            application.email ||
            application.candidate?.email ||
            "Not available"],

        ["Candidate ID",
            application.candidateId ??
            application.candidate?.id ??
            "Not available"],

        ["Job Title", getJobTitle(application)],

        ["Job ID",
            application.jobId ??
            application.job?.id ??
            "Not available"],

        ["Status", formatStatus(getStatus(application))],

        ["Applied Date",
            application.appliedDate ||
            application.createdAt ||
            "Not available"],

        ["Cover Letter",
            application.coverLetter || "Not provided"]

    ];


    details.innerHTML = fields.map(([label, value]) => `

        <div class="detail-row">

            <small>${escapeHTML(label)}</small>

            <p>${escapeHTML(value)}</p>

        </div>

    `).join("");


    viewModal.classList.add("show");

}


// ======================================
// DELETE APPLICATION
// ======================================

async function deleteApplication(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this application?"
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

        showToast("Application deleted successfully!");

        await loadApplications();


    } catch (error) {

        console.error(error);

        showToast(error.message, true);

    }

}


// ======================================
// CARD BUTTON EVENTS
// ======================================

applicationGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;

    if (action === "view") {

        viewApplication(id);

    }

    if (action === "edit") {

        editApplication(id);

    }

    if (action === "delete") {

        deleteApplication(id);

    }

});


// ======================================
// SEARCH
// ======================================

searchInput.addEventListener("input", renderApplications);


// ======================================
// STATUS FILTER
// ======================================

statusFilter.addEventListener("change", renderApplications);


// ======================================
// CLEAR FILTER
// ======================================

document.getElementById("clearFilter")
    .addEventListener("click", function() {

        searchInput.value = "";

        statusFilter.value = "";

        renderApplications();

    });


// ======================================
// REFRESH
// ======================================

document.getElementById("refreshBtn")
    .addEventListener("click", loadApplications);


// ======================================
// MODAL EVENTS
// ======================================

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


// Close modal when clicking outside

applicationModal.addEventListener("click", function(event) {

    if (event.target === applicationModal) {
        closeAddModal();
    }

});

viewModal.addEventListener("click", function(event) {

    if (event.target === viewModal) {
        viewModal.classList.remove("show");
    }

});


// ======================================
// LOGOUT
// ======================================

document.getElementById("logoutBtn")
    .addEventListener("click", function() {

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("role");

    });


// ======================================
// INITIAL LOAD
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    loadApplications();

});