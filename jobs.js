const JOB_API = "http://localhost:8080/api/jobs";

let jobs = [];

function jobHeaders() {
    const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json"
    };

    if (token && token !== "undefined") {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}


// LOAD JOBS

async function loadJobs() {

    const container = document.getElementById("jobContainer");

    container.innerHTML =
        '<div class="job-empty">Loading job opportunities...</div>';

    try {

        const response = await fetch(`${JOB_API}/all`, {
            method: "GET",
            headers: jobHeaders()
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        jobs = Array.isArray(data)
            ? data
            : (data.content || data.jobs || []);

        filterJobs();

        updateJobStatistics();

    } catch (error) {

        console.error("Job loading error:", error);

        container.innerHTML = `
            <div class="job-empty">
                <i class="bi bi-exclamation-circle"></i>
                <h3>Unable to load jobs</h3>
                <p>Check Spring Boot and the job API endpoint.</p>
                <button class="refresh-job-btn" onclick="loadJobs()">
                    Try Again
                </button>
            </div>
        `;
    }
}


// DISPLAY JOBS

function displayJobs(list) {

    const container = document.getElementById("jobContainer");

    document.getElementById("jobCount").textContent =
        `${list.length} Jobs`;

    container.replaceChildren();

    if (!list.length) {

        const empty = document.createElement("div");
        empty.className = "job-empty";
        empty.textContent = "No jobs found.";

        container.appendChild(empty);
        return;
    }

    list.forEach(job => {

        const id = job.id ?? job.jobId;

        const title = job.title || job.jobTitle || "Untitled Job";

        const company = job.companyName || "Company not specified";

        const status = String(job.status || "ACTIVE").toUpperCase();

        const skills = Array.isArray(job.skillsRequired)
            ? job.skillsRequired
            : String(job.skillsRequired || job.skills || "")
                .split(",")
                .map(s => s.trim())
                .filter(Boolean);

        const card = document.createElement("article");
        card.className = "job-card";

        const top = document.createElement("div");
        top.className = "job-card-top";

        const icon = document.createElement("div");
        icon.className = "job-icon";
        icon.innerHTML = '<i class="bi bi-briefcase-fill"></i>';

        const badge = document.createElement("span");
        badge.className =
            status === "CLOSED" ? "job-status closed" : "job-status";

        badge.textContent = status;

        top.append(icon, badge);

        const heading = document.createElement("h3");
        heading.textContent = title;

        const companyText = document.createElement("p");
        companyText.className = "job-company";
        companyText.textContent = company;

        const meta = document.createElement("div");
        meta.className = "job-meta";

        const details = [
            ["bi-geo-alt", job.location || "Not specified"],
            ["bi-clock", job.jobType || "Not specified"],
            ["bi-award", job.experienceRequired || job.experience || "Not specified"],
            ["bi-currency-rupee", job.salary || "Not specified"]
        ];

        details.forEach(([iconName, value]) => {

            const p = document.createElement("p");

            const i = document.createElement("i");
            i.className = `bi ${iconName}`;

            p.append(i, document.createTextNode(value));

            meta.appendChild(p);
        });

        const skillContainer = document.createElement("div");
        skillContainer.className = "job-skills";

        skills.slice(0, 6).forEach(skill => {

            const tag = document.createElement("span");
            tag.className = "skill-tag";
            tag.textContent = skill;

            skillContainer.appendChild(tag);
        });

        const actions = document.createElement("div");
        actions.className = "job-card-actions";

        actions.append(
            makeJobButton("bi-eye", "View", () => viewJob(id)),
            makeJobButton("bi-pencil", "Edit", () => editJob(id)),
            makeJobButton("bi-trash", "Delete", () => deleteJob(id), "job-delete")
        );

        card.append(
            top,
            heading,
            companyText,
            meta,
            skillContainer,
            actions
        );

        container.appendChild(card);

    });
}


function makeJobButton(icon, label, callback, extraClass = "") {

    const button = document.createElement("button");

    button.className = extraClass;

    const i = document.createElement("i");
    i.className = `bi ${icon}`;

    button.append(i, document.createTextNode(" " + label));

    button.addEventListener("click", callback);

    return button;
}


// FILTER JOBS

function filterJobs() {

    const search = document.getElementById("jobSearch")
        .value.toLowerCase().trim();

    const type = document.getElementById("jobTypeFilter").value;

    const status = document.getElementById("jobStatusFilter").value;

    const filtered = jobs.filter(job => {

        const title = job.title || job.jobTitle || "";

        const searchText = [
            title,
            job.companyName,
            job.location,
            job.skills
        ].join(" ").toLowerCase();

        const matchesSearch = searchText.includes(search);

        const matchesType =
            !type || String(job.jobType || "").toUpperCase() === type;

        const matchesStatus =
            !status || String(job.status || "ACTIVE").toUpperCase() === status;

        return matchesSearch && matchesType && matchesStatus;

    });

    displayJobs(filtered);
}


// STATISTICS

function updateJobStatistics() {

    const total = jobs.length;

    const active = jobs.filter(j =>
        String(j.status || "ACTIVE").toUpperCase() === "ACTIVE"
    ).length;

    const closed = jobs.filter(j =>
        String(j.status || "").toUpperCase() === "CLOSED"
    ).length;

    const applications = jobs.reduce((sum, job) =>
        sum + Number(job.applicationCount || 0), 0
    );

    animateJobNumber("totalJobs", total);
    animateJobNumber("activeJobs", active);
    animateJobNumber("closedJobs", closed);
    animateJobNumber("totalJobApplications", applications);
}


function animateJobNumber(id, target) {

    const element = document.getElementById(id);

    const start = performance.now();
    const duration = 700;

    function update(now) {

        const progress = Math.min((now - start) / duration, 1);

        element.textContent = Math.floor(target * progress);

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}


// OPEN FORM

function openJobForm() {

    document.getElementById("jobForm").reset();

    document.getElementById("jobId").value = "";

    document.getElementById("jobModalTitle").textContent =
        "Post New Job";

    document.getElementById("jobFormMessage").textContent = "";

    document.getElementById("jobModal").classList.add("active");
}


function closeJobForm() {
    document.getElementById("jobModal").classList.remove("active");
}


// SAVE / UPDATE JOB

document.getElementById("jobForm").addEventListener("submit", async event => {

    event.preventDefault();

    const id = document.getElementById("jobId").value;

    const job = {

        title: document.getElementById("jobTitle").value.trim(),

        companyName: document.getElementById("companyName").value.trim(),

        location: document.getElementById("jobLocation").value.trim(),

        jobType: document.getElementById("jobType").value,

        experienceRequired: document.getElementById("experience").value.trim(),

        salary: Number(document.getElementById("salary").value) || null,

        skillsRequired: document.getElementById("skills").value.trim(),

        description: document.getElementById("description").value.trim()

    };

    const recruiterId = document.getElementById("recruiterId").value;

    if (recruiterId) {
        job.recruiterId = Number(recruiterId);
    }

    const button = document.getElementById("jobSaveButton");

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        const url = id
            ? `${JOB_API}/update/${encodeURIComponent(id)}`
            : `${JOB_API}/create`;

        const response = await fetch(url, {

            method: id ? "PUT" : "POST",

            headers: jobHeaders(),

            body: JSON.stringify(job)

        });

        if (!response.ok) {

            const message = await response.text();

            throw new Error(message || `Request failed: ${response.status}`);
        }

        closeJobForm();

        alert(id
            ? "Job updated successfully!"
            : "Job posted successfully!"
        );

        await loadJobs();

    } catch (error) {

        console.error(error);

        document.getElementById("jobFormMessage").textContent =
            error.message || "Unable to save job.";

    } finally {

        button.disabled = false;

        button.innerHTML =
            '<i class="bi bi-check-circle"></i> Save Job';
    }

});


// EDIT JOB

function editJob(id) {

    const job = jobs.find(j =>
        String(j.id ?? j.jobId) === String(id)
    );

    if (!job) return;

    document.getElementById("jobId").value =
        job.id ?? job.jobId;

    document.getElementById("jobTitle").value =
        job.title || job.jobTitle || "";

    document.getElementById("companyName").value =
        job.companyName || "";

    document.getElementById("jobLocation").value =
        job.location || "";

    document.getElementById("jobType").value =
        job.jobType || "";

    document.getElementById("experience").value =
        job.experience || "";

    document.getElementById("salary").value =
        job.salary || "";

    document.getElementById("skills").value =
        Array.isArray(job.skills)
            ? job.skills.join(", ")
            : job.skills || "";

    document.getElementById("description").value =
        job.description || "";

    document.getElementById("jobStatus").value =
        job.status || "ACTIVE";

    document.getElementById("recruiterId").value =
        job.recruiterId || "";

    document.getElementById("jobModalTitle").textContent =
        "Edit Job Details";

    document.getElementById("jobFormMessage").textContent = "";

    document.getElementById("jobModal").classList.add("active");
}


// VIEW JOB

function viewJob(id) {

    const job = jobs.find(j =>
        String(j.id ?? j.jobId) === String(id)
    );

    if (!job) return;

    const details = document.getElementById("viewJobDetails");

    details.replaceChildren();

    const wrapper = document.createElement("div");
    wrapper.className = "view-job-details";

    const fields = [
        ["Job Title", job.title || job.jobTitle],
        ["Company", job.companyName],
        ["Location", job.location],
        ["Job Type", job.jobType],
        ["Experience", job.experience],
        ["Salary", job.salary],
        ["Skills", Array.isArray(job.skills)
            ? job.skills.join(", ")
            : job.skills],
        ["Description", job.description],
        ["Status", job.status]
    ];

    fields.forEach(([label, value]) => {

        if (value === undefined || value === null || value === "") return;

        const p = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = label + ": ";

        p.append(strong, document.createTextNode(String(value)));

        wrapper.appendChild(p);
    });

    details.appendChild(wrapper);

    document.getElementById("viewJobModal").classList.add("active");
}


function closeViewJob() {
    document.getElementById("viewJobModal").classList.remove("active");
}


// DELETE JOB

async function deleteJob(id) {

    if (!confirm("Are you sure you want to delete this job?")) {
        return;
    }

    try {

        const response = await fetch(
            `${JOB_API}/delete/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: jobHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(`Delete failed: ${response.status}`);
        }

        alert("Job deleted successfully!");

        await loadJobs();

    } catch (error) {

        console.error(error);

        alert(error.message || "Unable to delete job.");
    }
}


// INITIAL LOAD

document.addEventListener("DOMContentLoaded", loadJobs);