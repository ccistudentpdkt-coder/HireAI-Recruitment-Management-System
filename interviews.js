// ==========================================
// HIREAI - INTERVIEW MANAGEMENT
// ==========================================

const API_URL = "http://localhost:8080/api/interviews";

let interviews = [];


// ==========================================
// DOM ELEMENTS
// ==========================================

const interviewsGrid =
    document.getElementById("interviewsGrid");

const interviewModal =
    document.getElementById("interviewModal");

const viewModal =
    document.getElementById("viewModal");

const interviewForm =
    document.getElementById("interviewForm");

const searchInput =
    document.getElementById("searchInput");

const statusFilter =
    document.getElementById("statusFilter");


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
            // Use the default error message.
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
// TOAST MESSAGE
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

function getInterviewId(item) {

    return item.id ?? item.interviewId;

}


function getCandidateName(item) {

    return item.candidateName ||
           item.candidate?.fullName ||
           `Candidate #${item.candidateId ?? "N/A"}`;

}


function getJobTitle(item) {

    return item.jobTitle ||
           item.job?.title ||
           `Job #${item.jobId ?? "N/A"}`;

}


function getStatus(item) {

    return String(
        item.status || "SCHEDULED"
    ).toUpperCase();

}


function formatStatus(status) {

    const labels = {

        SCHEDULED: "Scheduled",

        CONFIRMED: "Confirmed",

        COMPLETED: "Completed",

        CANCELLED: "Cancelled",

        SELECTED: "Selected",

        REJECTED: "Rejected",

        ON_HOLD: "On Hold"

    };

    return labels[status] || status.replaceAll("_", " ");

}


// ==========================================
// LOAD INTERVIEWS
// ==========================================

async function loadInterviews() {

    interviewsGrid.innerHTML = `

        <div class="loading">

            <i class="bi bi-arrow-repeat"></i>

            Loading interviews...

        </div>

    `;

    try {

        const response = await fetch(`${API_URL}/all`, {

            method: "GET",

            headers: getHeaders()

        });

        const data = await handleResponse(response);

        interviews = Array.isArray(data)
            ? data
            : data?.content || data?.interviews || [];

        renderInterviews();

        updateStatistics();

    } catch (error) {

        console.error("Interview loading error:", error);

        interviews = [];

        updateStatistics();

        interviewsGrid.innerHTML = `

            <div class="empty-state">

                <i class="bi bi-exclamation-circle"></i>

                <h3>Unable to Load Interviews</h3>

                <p>${escapeHTML(error.message)}</p>

            </div>

        `;

        showToast(error.message, true);

    }

}


// ==========================================
// RENDER INTERVIEWS
// ==========================================

function renderInterviews() {

    const search =
        searchInput.value.trim().toLowerCase();

    const selectedStatus =
        statusFilter.value;


    const filtered = interviews.filter(item => {

        const candidateName =
            getCandidateName(item).toLowerCase();

        const jobTitle =
            getJobTitle(item).toLowerCase();

        const interviewer =
            String(item.interviewerName || "").toLowerCase();

        const email =
            String(item.interviewerEmail || "").toLowerCase();

        const matchesSearch =
            candidateName.includes(search) ||
            jobTitle.includes(search) ||
            interviewer.includes(search) ||
            email.includes(search);

        const matchesStatus =
            !selectedStatus ||
            getStatus(item) === selectedStatus;

        return matchesSearch && matchesStatus;

    });


    if (filtered.length === 0) {

        interviewsGrid.innerHTML = `

            <div class="empty-state">

                <i class="bi bi-calendar-x"></i>

                <h3>No Interviews Found</h3>

                <p>Try changing your search or filter.</p>

            </div>

        `;

        return;

    }


    interviewsGrid.innerHTML = filtered.map(item => {

        const id = getInterviewId(item);

        const candidate = getCandidateName(item);

        const job = getJobTitle(item);

        const status = getStatus(item);

        const date =
            item.interviewDate || "Not available";

        const time =
            item.interviewTime || "Not available";

        const interviewer =
            item.interviewerName || "Not available";

        const mode =
            item.interviewMode || item.mode || "ONLINE";

        const initial =
            candidate.charAt(0).toUpperCase();


        return `

            <div class="interview-card">

                <div class="card-top">

                    <div class="candidate-info">

                        <div class="candidate-avatar">

                            ${escapeHTML(initial)}

                        </div>

                        <div>

                            <h3>
                                ${escapeHTML(candidate)}
                            </h3>

                            <p>
                                ${escapeHTML(job)}
                            </p>

                        </div>

                    </div>


                    <span class="status status-${escapeHTML(status)}">

                        ${escapeHTML(formatStatus(status))}

                    </span>

                </div>


                <div class="card-divider"></div>


                <div class="interview-meta">

                    <div class="meta-item">

                        <small>Interview Date</small>

                        <p>
                            <i class="bi bi-calendar"></i>
                            ${escapeHTML(date)}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Interview Time</small>

                        <p>
                            <i class="bi bi-clock"></i>
                            ${escapeHTML(time)}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Interviewer</small>

                        <p>
                            ${escapeHTML(interviewer)}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Interview Mode</small>

                        <p>
                            ${escapeHTML(mode)}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Interview ID</small>

                        <p>
                            #${escapeHTML(id ?? "N/A")}
                        </p>

                    </div>


                    <div class="meta-item">

                        <small>Candidate ID</small>

                        <p>
                            ${escapeHTML(item.candidateId ??
                                item.candidate?.id ?? "N/A")}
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


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStatistics() {

    const total = interviews.length;

    const scheduled = interviews.filter(item =>
        ["SCHEDULED", "CONFIRMED"].includes(getStatus(item))
    ).length;

    const completed = interviews.filter(item =>
        getStatus(item) === "COMPLETED"
    ).length;

    const cancelled = interviews.filter(item =>
        getStatus(item) === "CANCELLED"
    ).length;


    document.getElementById("totalInterviews").textContent =
        total;

    document.getElementById("scheduledInterviews").textContent =
        scheduled;

    document.getElementById("completedInterviews").textContent =
        completed;

    document.getElementById("cancelledInterviews").textContent =
        cancelled;

}


// ==========================================
// OPEN SCHEDULE MODAL
// ==========================================

function openScheduleModal() {

    interviewForm.reset();

    document.getElementById("interviewId").value = "";

    document.getElementById("modalTitle").textContent =
        "Schedule Interview";

    document.getElementById("submitButton").textContent =
        "Schedule Interview";

    interviewModal.classList.add("show");

}


// ==========================================
// CLOSE MODAL
// ==========================================

function closeScheduleModal() {

    interviewModal.classList.remove("show");

}


// ==========================================
// ADD / UPDATE INTERVIEW
// ==========================================

interviewForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const id =
        document.getElementById("interviewId").value;


    const interviewDate = document.getElementById("interviewDate").value;
    const interviewTime = document.getElementById("interviewTime").value;
    const interviewData = {
        applicationId: Number(document.getElementById("applicationId").value),
        recruiterId: Number(document.getElementById("recruiterId").value),
        interviewerName: document.getElementById("interviewerName").value.trim(),
        interviewType: document.getElementById("interviewMode").value,
        interviewDateTime: `${interviewDate}T${interviewTime}:00`,
        meetingLink: document.getElementById("meetingLink").value.trim(),
        location: document.getElementById("interviewLocation").value.trim(),
        notes: document.getElementById("feedback").value.trim()
    };

    if (!Number.isInteger(interviewData.applicationId) || interviewData.applicationId <= 0 ||
        !Number.isInteger(interviewData.recruiterId) || interviewData.recruiterId <= 0) {
        showToast("Enter valid Application ID and Recruiter ID", true);
        return;
    }



    const button =
        document.getElementById("submitButton");

    button.disabled = true;

    button.textContent = "Saving...";


    try {

        let response;


        if (id) {

            response = await fetch(
                `${API_URL}/update/${encodeURIComponent(id)}`,
                {

                    method: "PUT",

                    headers: getHeaders(),

                    body: JSON.stringify(interviewData)

                }
            );

        } else {

            response = await fetch(`${API_URL}/schedule`, {

                method: "POST",

                headers: getHeaders(),

                body: JSON.stringify(interviewData)

            });

        }


        await handleResponse(response);

        closeScheduleModal();

        showToast(
            id
                ? "Interview updated successfully!"
                : "Interview scheduled successfully!"
        );

        await loadInterviews();


    } catch (error) {

        console.error(error);

        showToast(error.message, true);

    } finally {

        button.disabled = false;

        button.textContent =
            id ? "Update Interview" : "Schedule Interview";

    }

});


// ==========================================
// EDIT INTERVIEW
// ==========================================

function editInterview(id) {

    const item = interviews.find(interview =>
        String(getInterviewId(interview)) === String(id)
    );

    if (!item) {

        showToast("Interview not found", true);

        return;

    }


    document.getElementById("interviewId").value =
        getInterviewId(item);

    document.getElementById("candidateId").value =
        item.candidateId ?? item.candidate?.id ?? "";

    document.getElementById("jobId").value =
        item.jobId ?? item.job?.id ?? "";

    document.getElementById("interviewerName").value =
        item.interviewerName || "";

    document.getElementById("interviewerEmail").value =
        item.interviewerEmail || "";

    document.getElementById("interviewDate").value =
        item.interviewDate || "";

    document.getElementById("interviewTime").value =
        item.interviewTime || "";

    document.getElementById("interviewMode").value =
        item.interviewMode || item.mode || "ONLINE";

    document.getElementById("interviewStatus").value =
        getStatus(item);

    document.getElementById("meetingLink").value =
        item.meetingLink || "";

    document.getElementById("feedback").value =
        item.feedback || "";


    document.getElementById("modalTitle").textContent =
        "Update Interview";

    document.getElementById("submitButton").textContent =
        "Update Interview";

    interviewModal.classList.add("show");

}


// ==========================================
// VIEW INTERVIEW
// ==========================================

function viewInterview(id) {

    const item = interviews.find(interview =>
        String(getInterviewId(interview)) === String(id)
    );

    if (!item) {

        showToast("Interview not found", true);

        return;

    }


    const fields = [

        ["Interview ID", getInterviewId(item)],

        ["Candidate Name", getCandidateName(item)],

        ["Candidate ID",
            item.candidateId ?? item.candidate?.id ?? "N/A"],

        ["Job Title", getJobTitle(item)],

        ["Job ID",
            item.jobId ?? item.job?.id ?? "N/A"],

        ["Interviewer Name", item.interviewerName],

        ["Interviewer Email", item.interviewerEmail],

        ["Interview Date", item.interviewDate],

        ["Interview Time", item.interviewTime],

        ["Interview Mode", item.interviewMode || item.mode],

        ["Interview Status", formatStatus(getStatus(item))],

        ["Meeting Link / Venue", item.meetingLink],

        ["Feedback", item.feedback]

    ];


    document.getElementById("interviewDetails").innerHTML =
        fields.map(([label, value]) => `

            <div class="detail-row">

                <small>${escapeHTML(label)}</small>

                <p>${escapeHTML(value || "Not available")}</p>

            </div>

        `).join("");


    viewModal.classList.add("show");

}


// ==========================================
// DELETE INTERVIEW
// ==========================================

async function deleteInterview(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this interview?"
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

        showToast("Interview deleted successfully!");

        await loadInterviews();


    } catch (error) {

        console.error(error);

        showToast(error.message, true);

    }

}


// ==========================================
// CARD ACTION EVENTS
// ==========================================

interviewsGrid.addEventListener("click", function(event) {

    const button =
        event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;


    if (action === "view") {

        viewInterview(id);

    }

    if (action === "edit") {

        editInterview(id);

    }

    if (action === "delete") {

        deleteInterview(id);

    }

});


// ==========================================
// SEARCH
// ==========================================

searchInput.addEventListener("input", renderInterviews);


// ==========================================
// STATUS FILTER
// ==========================================

statusFilter.addEventListener("change", renderInterviews);


// ==========================================
// CLEAR FILTER
// ==========================================

document.getElementById("clearFilter")
    .addEventListener("click", function() {

        searchInput.value = "";

        statusFilter.value = "";

        renderInterviews();

    });


// ==========================================
// REFRESH
// ==========================================

document.getElementById("refreshBtn")
    .addEventListener("click", loadInterviews);


// ==========================================
// MODAL EVENTS
// ==========================================

document.getElementById("openScheduleModal")
    .addEventListener("click", openScheduleModal);

document.getElementById("closeModal")
    .addEventListener("click", closeScheduleModal);

document.getElementById("cancelModal")
    .addEventListener("click", closeScheduleModal);

document.getElementById("closeViewModal")
    .addEventListener("click", function() {

        viewModal.classList.remove("show");

    });


interviewModal.addEventListener("click", function(event) {

    if (event.target === interviewModal) {

        closeScheduleModal();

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

    loadInterviews();

});