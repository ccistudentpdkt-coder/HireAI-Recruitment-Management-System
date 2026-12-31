const RESUME_API = "http://localhost:8080/api/resume";

const MAX_RESUME_SIZE = 5 * 1024 * 1024;

let resumes = [];

let selectedResumeFile = null;

let previewObjectUrl = null;


// AUTH HEADERS

function resumeHeaders(includeJson = true) {

    const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

    const headers = {};

    if (includeJson) {
        headers["Content-Type"] = "application/json";
    }

    if (token && token !== "undefined") {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}


// LOAD RESUMES

async function loadResumes() {

    const container = document.getElementById("resumeContainer");

    container.innerHTML =
        '<div class="resume-empty">Loading resumes...</div>';

    try {

        const response = await fetch(`${RESUME_API}/all`, {
            method: "GET",
            headers: resumeHeaders()
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        resumes = Array.isArray(data)
            ? data
            : (data.content || data.resumes || []);

        filterResumes();

        updateResumeStatistics();

    } catch (error) {

        console.error("Resume loading error:", error);

        container.innerHTML = `
            <div class="resume-empty">
                <i class="bi bi-exclamation-circle"></i>
                <h3>Unable to load resumes</h3>
                <p>Check Spring Boot and Resume API endpoint.</p>
                <button class="resume-refresh" onclick="loadResumes()">
                    Try Again
                </button>
            </div>
        `;
    }
}


// DISPLAY RESUMES

function displayResumes(list) {

    const container = document.getElementById("resumeContainer");

    document.getElementById("resumeCount").textContent =
        `${list.length} Resumes`;

    container.replaceChildren();

    if (!list.length) {

        const empty = document.createElement("div");

        empty.className = "resume-empty";

        empty.textContent = "No resumes found.";

        container.appendChild(empty);

        return;
    }

    list.forEach(resume => {

        const id = resume.id ?? resume.resumeId;

        const fileName =
            resume.fileName ||
            resume.resumeName ||
            "Candidate Resume";

        const candidate =
            resume.candidateName ||
            `Candidate #${resume.candidateId ?? "Unknown"}`;

        const fileType = getFileType(
            resume.fileType || fileName
        );

        const card = document.createElement("article");

        card.className = "resume-card";

        const top = document.createElement("div");
        top.className = "resume-card-top";

        const icon = document.createElement("div");
        icon.className = "resume-file-icon";

        const iconElement = document.createElement("i");

        iconElement.className =
            fileType === "PDF"
                ? "bi bi-file-earmark-pdf-fill"
                : "bi bi-file-earmark-word-fill";

        icon.appendChild(iconElement);

        const type = document.createElement("span");
        type.className = "resume-file-type";
        type.textContent = fileType;

        top.append(icon, type);

        const heading = document.createElement("h3");
        heading.textContent = fileName;

        const candidateText = document.createElement("p");
        candidateText.className = "resume-candidate";
        candidateText.textContent = candidate;

        const info = document.createElement("div");
        info.className = "resume-card-info";

        const details = [
            ["bi-person", `Candidate ID: ${resume.candidateId ?? "N/A"}`],
            ["bi-calendar", formatDate(resume.uploadDate || resume.createdAt)],
            ["bi-file-earmark", `Type: ${fileType}`],
            ["bi-chat-left-text", resume.description || "No description"]
        ];

        details.forEach(([iconName, value]) => {

            const p = document.createElement("p");

            const i = document.createElement("i");

            i.className = `bi ${iconName}`;

            p.append(i, document.createTextNode(value));

            info.appendChild(p);
        });

        const actions = document.createElement("div");

        actions.className = "resume-card-actions";

        actions.append(
            createResumeButton(
                "bi-eye",
                "Preview",
                () => previewResume(id, fileType)
            ),

            createResumeButton(
                "bi-download",
                "Download",
                () => downloadResume(id)
            ),

            createResumeButton(
                "bi-trash",
                "Delete",
                () => deleteResume(id),
                "delete-resume"
            )
        );

        card.append(
            top,
            heading,
            candidateText,
            info,
            actions
        );

        container.appendChild(card);

    });
}


function createResumeButton(icon, label, callback, extraClass = "") {

    const button = document.createElement("button");

    button.className = extraClass;

    const i = document.createElement("i");

    i.className = `bi ${icon}`;

    button.append(i, document.createTextNode(" " + label));

    button.addEventListener("click", callback);

    return button;
}


// FILE TYPE

function getFileType(value) {

    const text = String(value || "").toUpperCase();

    if (text.includes("PDF")) return "PDF";

    if (text.includes("DOCX")) return "DOCX";

    if (text.includes("DOC")) return "DOC";

    return "OTHER";
}


// DATE

function formatDate(value) {

    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleDateString("en-IN");
}


// STATISTICS

function updateResumeStatistics() {

    const total = resumes.length;

    const pdf = resumes.filter(r =>
        getFileType(r.fileType || r.fileName) === "PDF"
    ).length;

    const doc = resumes.filter(r => {
        const type = getFileType(r.fileType || r.fileName);
        return type === "DOC" || type === "DOCX";
    }).length;

    const recent = resumes.filter(r => {

        const date = new Date(r.uploadDate || r.createdAt);

        if (Number.isNaN(date.getTime())) return false;

        return (Date.now() - date.getTime()) <=
            30 * 24 * 60 * 60 * 1000;

    }).length;

    animateResumeNumber("totalResumes", total);
    animateResumeNumber("pdfResumes", pdf);
    animateResumeNumber("docResumes", doc);
    animateResumeNumber("recentResumes", recent);
}


function animateResumeNumber(id, target) {

    const element = document.getElementById(id);

    const start = performance.now();

    function update(now) {

        const progress = Math.min((now - start) / 700, 1);

        element.textContent = Math.floor(target * progress);

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}


// SEARCH AND FILTER

function filterResumes() {

    const search = document.getElementById("resumeSearch")
        .value.toLowerCase().trim();

    const type = document.getElementById("fileTypeFilter").value;

    const filtered = resumes.filter(resume => {

        const text = [
            resume.fileName,
            resume.resumeName,
            resume.candidateName,
            resume.email,
            resume.candidateId,
            resume.description
        ].join(" ").toLowerCase();

        const matchesSearch = text.includes(search);

        const matchesType =
            !type ||
            getFileType(resume.fileType || resume.fileName) === type;

        return matchesSearch && matchesType;

    });

    displayResumes(filtered);
}


// UPLOAD MODAL

function openUploadModal() {

    document.getElementById("resumeForm").reset();

    selectedResumeFile = null;

    document.getElementById("selectedFile").textContent =
        "No file selected";

    document.getElementById("resumeFormMessage").textContent = "";

    document.getElementById("uploadModal").classList.add("active");
}


function closeUploadModal() {

    document.getElementById("uploadModal").classList.remove("active");
}


// FILE VALIDATION

function validateResumeFile(file) {

    if (!file) {
        throw new Error("Please select a resume.");
    }

    const allowedExtensions = ["pdf"];

    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        throw new Error("Only PDF files are supported by this backend.");
    }

    if (file.size > MAX_RESUME_SIZE) {
        throw new Error("Maximum file size is 5 MB.");
    }

    if (file.size === 0) {
        throw new Error("The selected file is empty.");
    }

    return true;
}


// SELECT FILE

const resumeFileInput = document.getElementById("resumeFile");

resumeFileInput.addEventListener("change", event => {

    const file = event.target.files[0];

    try {

        validateResumeFile(file);

        selectedResumeFile = file;

        document.getElementById("selectedFile").textContent =
            `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;

        document.getElementById("resumeFormMessage").textContent = "";

    } catch (error) {

        selectedResumeFile = null;

        resumeFileInput.value = "";

        document.getElementById("selectedFile").textContent =
            "No file selected";

        document.getElementById("resumeFormMessage").textContent =
            error.message;
    }

});


// DRAG AND DROP

const uploadArea = document.getElementById("uploadArea");

uploadArea.addEventListener("dragover", event => {

    event.preventDefault();

    uploadArea.classList.add("dragging");

});

uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("dragging");

});

uploadArea.addEventListener("drop", event => {

    event.preventDefault();

    uploadArea.classList.remove("dragging");

    const file = event.dataTransfer.files[0];

    try {

        validateResumeFile(file);

        selectedResumeFile = file;

        const dataTransfer = new DataTransfer();

        dataTransfer.items.add(file);

        resumeFileInput.files = dataTransfer.files;

        document.getElementById("selectedFile").textContent =
            `Selected: ${file.name}`;

        document.getElementById("resumeFormMessage").textContent = "";

    } catch (error) {

        selectedResumeFile = null;

        resumeFileInput.value = "";

        document.getElementById("resumeFormMessage").textContent =
            error.message;
    }

});


// UPLOAD RESUME

document.getElementById("resumeForm").addEventListener("submit", async event => {

    event.preventDefault();

    const candidateId =
        document.getElementById("candidateId").value.trim();

    const description =
        document.getElementById("resumeDescription").value.trim();

    const file = selectedResumeFile || resumeFileInput.files[0];

    try {

        validateResumeFile(file);

        if (!candidateId || Number(candidateId) <= 0) {
            throw new Error("Enter a valid Candidate ID.");
        }

    } catch (error) {

        document.getElementById("resumeFormMessage").textContent =
            error.message;

        return;
    }

    const formData = new FormData();

    formData.append("candidateId", candidateId);
    formData.append("file", file);

    const button = document.getElementById("uploadButton");

    button.disabled = true;
    button.textContent = "Uploading...";

    try {

        const response = await fetch(`${RESUME_API}/upload`, {

            method: "POST",

            headers: resumeHeaders(false),

            body: formData

        });

        if (!response.ok) {

            const message = await response.text();

            throw new Error(message || `Upload failed: ${response.status}`);
        }

        alert("Resume uploaded successfully!");

        closeUploadModal();

        await loadResumes();

    } catch (error) {

        console.error(error);

        document.getElementById("resumeFormMessage").textContent =
            error.message || "Resume upload failed.";

    } finally {

        button.disabled = false;

        button.innerHTML =
            '<i class="bi bi-cloud-upload"></i> Upload Resume';
    }

});


// DOWNLOAD RESUME

async function downloadResume(id) {

    try {

        const response = await fetch(
            `${RESUME_API}/download/${encodeURIComponent(id)}`,
            {
                method: "GET",
                headers: resumeHeaders(false)
            }
        );

        if (!response.ok) {
            throw new Error(`Download failed: ${response.status}`);
        }

        const blob = await response.blob();

        const objectUrl = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = objectUrl;

        const resume = resumes.find(r =>
            String(r.id ?? r.resumeId) === String(id)
        );

        link.download =
            resume?.fileName || resume?.resumeName || `resume-${id}`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        URL.revokeObjectURL(objectUrl);

    } catch (error) {

        console.error(error);

        alert(error.message || "Unable to download resume.");
    }
}


// PDF PREVIEW

async function previewResume(id, fileType) {

    if (fileType !== "PDF") {

        alert("Preview is available only for PDF resumes. Use Download for DOC/DOCX files.");

        return;
    }

    try {

        const response = await fetch(
            `${RESUME_API}/download/${encodeURIComponent(id)}`,
            {
                method: "GET",
                headers: resumeHeaders(false)
            }
        );

        if (!response.ok) {
            throw new Error(`Preview failed: ${response.status}`);
        }

        const blob = await response.blob();

        if (previewObjectUrl) {
            URL.revokeObjectURL(previewObjectUrl);
        }

        previewObjectUrl = URL.createObjectURL(blob);

        document.getElementById("resumePreviewFrame").src =
            previewObjectUrl;

        const resume = resumes.find(r =>
            String(r.id ?? r.resumeId) === String(id)
        );

        document.getElementById("previewTitle").textContent =
            resume?.fileName || "Resume Preview";

        document.getElementById("previewModal").classList.add("active");

    } catch (error) {

        console.error(error);

        alert(error.message || "Unable to preview resume.");
    }
}


function closePreview() {

    document.getElementById("previewModal").classList.remove("active");

    document.getElementById("resumePreviewFrame").src = "about:blank";

    if (previewObjectUrl) {

        URL.revokeObjectURL(previewObjectUrl);

        previewObjectUrl = null;
    }
}


// DELETE RESUME

async function deleteResume(id) {

    if (!confirm("Are you sure you want to delete this resume?")) {
        return;
    }

    try {

        const response = await fetch(
            `${RESUME_API}/delete/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: resumeHeaders(false)
            }
        );

        if (!response.ok) {
            throw new Error(`Delete failed: ${response.status}`);
        }

        alert("Resume deleted successfully!");

        await loadResumes();

    } catch (error) {

        console.error(error);

        alert(error.message || "Unable to delete resume.");
    }
}


// INITIAL LOAD

document.addEventListener("DOMContentLoaded", loadResumes);