const AI_API = "http://localhost:8080/api/ai";
const SCREEN_HEADERS = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};
const screenEscape = value => String(value ?? "-").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function screenRequest(url, options={}) {
  const response = await fetch(url, { ...options, headers: { ...SCREEN_HEADERS(), ...(options.headers || {}) } });
  const raw = await response.text(); let data = raw;
  try { data = raw ? JSON.parse(raw) : null; } catch {}
  if (!response.ok) throw new Error(data?.message || data?.error || raw || `HTTP ${response.status}`);
  return data;
}
async function loadScreeningHistory() {
  const tbody = document.getElementById("screeningTable");
  tbody.innerHTML = '<tr><td colspan="6" class="text-center">Loading...</td></tr>';
  try {
    const rows = await screenRequest(`${AI_API}/results`);
    const items = Array.isArray(rows) ? rows : (rows?.content || []);
    const scores = items.map(x => Number(x.matchScore ?? x.score ?? 0)).filter(Number.isFinite);
    document.getElementById("totalScreenings").textContent = items.length;
    document.getElementById("highMatches").textContent = items.filter(x => Number(x.matchScore ?? x.score ?? 0) >= 75).length;
    document.getElementById("averageScore").textContent = `${scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : 0}%`;
    document.getElementById("shortlistedCount").textContent = items.filter(x => String(x.recommendation || x.status || "").toUpperCase().includes("SHORTLIST")).length;
    tbody.innerHTML = items.map(x => `<tr><td>${screenEscape(x.id)}</td><td>${screenEscape(x.candidateName || x.candidateId || x.resumeId)}</td><td>${screenEscape(x.jobTitle || x.jobId)}</td><td>${screenEscape(x.matchScore ?? x.score ?? "-")}%</td><td>${screenEscape(x.recommendation || x.status || "-" )}</td><td>${screenEscape(x.createdAt || x.screenedAt || "-")}</td></tr>`).join("") || '<tr><td colspan="6" class="text-center">No screening results yet.</td></tr>';
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-warning">${screenEscape(e.message)}</td></tr>`;
  }
}
document.getElementById("screeningForm")?.addEventListener("submit", async e => {
  e.preventDefault();
  const button = document.getElementById("screenButton");
  const message = document.getElementById("screeningMessage");
  const resumeId = document.getElementById("resumeId").value;
  const jobId = document.getElementById("jobId").value;
  if (!(Number(resumeId) > 0) || !(Number(jobId) > 0)) { message.textContent = "Enter valid Resume ID and Job ID."; return; }
  button.disabled = true; message.className = "mt-3 text-info"; message.textContent = "Analyzing resume…";
  try {
    const data = await screenRequest(`${AI_API}/screen?resumeId=${encodeURIComponent(resumeId)}&jobId=${encodeURIComponent(jobId)}`, { method: "POST" });
    const score = data.matchScore ?? data.score ?? 0;
    document.getElementById("resultSection").style.display = "block";
    document.getElementById("matchScore").textContent = `${score}%`;
    document.getElementById("recommendation").textContent = data.recommendation || data.status || "Screening completed";
    document.getElementById("resultCandidate").textContent = data.candidateName || data.candidateId || resumeId;
    document.getElementById("resultJob").textContent = data.jobTitle || data.jobId || jobId;
    document.getElementById("matchedSkills").textContent = data.matchedSkills || "Not supplied by backend";
    document.getElementById("missingSkills").textContent = data.missingSkills || "Not supplied by backend";
    document.getElementById("resultExperience").textContent = data.experience || "Not supplied by backend";
    message.className = "mt-3 text-success"; message.textContent = "Screening completed successfully.";
    await loadScreeningHistory();
  } catch (err) { message.className = "mt-3 text-danger"; message.textContent = `Screening failed: ${err.message}`; }
  finally { button.disabled = false; }
});
document.addEventListener("DOMContentLoaded", loadScreeningHistory);
