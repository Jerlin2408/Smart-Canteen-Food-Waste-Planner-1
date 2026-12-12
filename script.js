const STORAGE_KEY = "smartCanteenFoodRecords";
const $ = (id) => document.getElementById(id);
let records = loadRecords();

function loadRecords() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
function statusFor(waste, prepared) {
  const ratio = prepared ? waste / prepared : 0;
  if (ratio <= 0.025) return '<span class="status status-good">On track</span>';
  if (ratio <= 0.06) return '<span class="status status-low">Low waste</span>';
  return '<span class="status status-high">Review</span>';
}
function renderRecords() {
  const rows = $("inventoryRows");
  const recent = $("recentEntries");
  $("recordCount").textContent = `${records.length} record${records.length === 1 ? "" : "s"}`;
  $("emptyState").classList.toggle("hidden", records.length > 0);
  rows.innerHTML = records.slice().reverse().map(r => `
    <tr>
      <td><b>${escapeHTML(r.name)}</b>${r.notes ? `<div class="muted">${escapeHTML(r.notes)}</div>` : ""}</td>
      <td>${r.prepared} portions</td><td>${r.leftover} portions</td><td>${Number(r.waste).toFixed(1)} kg</td><td>${formatDate(r.date)}</td>
      <td><button class="delete-btn" data-delete="${r.id}" aria-label="Delete ${escapeHTML(r.name)}" title="Delete record">✕</button></td>
    </tr>`).join("");
  recent.innerHTML = records.length ? records.slice(-3).reverse().map(r => `
    <tr><td><span class="food-avatar">🍽</span><b>${escapeHTML(r.name)}</b></td><td>${r.prepared} portions</td><td>${Number(r.waste).toFixed(1)} kg</td><td>${statusFor(r.waste, r.prepared)}</td></tr>`).join("") :
    `<tr><td colspan="4" class="muted">No entries saved yet. Add your first food record.</td></tr>`;
  const totalWaste = records.reduce((sum, r) => sum + Number(r.waste), 0);
  $("insightWaste").textContent = `${totalWaste.toFixed(1)} kg`;
  $("insightRecords").textContent = records.length;
  $("averageWaste").textContent = `${records.length ? (totalWaste / records.length).toFixed(1) : "0.0"} kg`;
  if (records.length) {
    $("wasteKg").textContent = totalWaste.toFixed(1);
    $("chartTotal").textContent = `${totalWaste.toFixed(1)} kg`;
  }
}
function navigate(section) {
  document.querySelectorAll(".page-section").forEach(el => el.classList.add("hidden"));
  const target = $(section);
  if (target) target.classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.section === section));
  $("pageName").textContent = section.charAt(0).toUpperCase() + section.slice(1);
  $("sidebar").classList.remove("open");
  window.location.hash = section;
}
document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", e => {
  e.preventDefault(); navigate(link.dataset.section);
}));
document.querySelectorAll("[data-jump]").forEach(link => link.addEventListener("click", e => {
  e.preventDefault(); navigate(link.dataset.jump);
}));
$("mobileMenu").addEventListener("click", () => $("sidebar").classList.toggle("open"));
$("quickAddBtn").addEventListener("click", () => { navigate("inventory"); $("foodName").focus(); });
$("inventoryAddBtn").addEventListener("click", () => $("foodName").focus());

$("foodForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("foodName").value.trim();
  const prepared = Number($("prepared").value);
  const leftover = Number($("leftover").value);
  const waste = Number($("waste").value);
  if (!name || prepared < 1 || leftover < 0 || waste < 0 || leftover > prepared) {
    showToast("Please check the values. Leftovers cannot exceed prepared portions.");
    return;
  }
  records.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    name, prepared, leftover, waste,
    notes: $("notes").value.trim(),
    date: new Date().toISOString()
  });
  saveRecords();
  renderRecords();
  e.target.reset();
  showToast("Food record saved successfully.");
});

$("inventoryRows").addEventListener("click", e => {
  const button = e.target.closest("[data-delete]");
  if (!button) return;
  records = records.filter(r => r.id !== button.dataset.delete);
  saveRecords(); renderRecords(); showToast("Food record deleted.");
});

$("plannerForm").addEventListener("submit", e => {
  e.preventDefault();
  const visitors = Number($("visitors").value);
  const mealsPerVisitor = Number($("mealsPerVisitor").value);
  const bufferRate = Number($("buffer").value);
  if (visitors < 1 || mealsPerVisitor < 1) return showToast("Enter valid demand details.");
  const base = visitors * mealsPerVisitor;
  const buffer = Math.ceil(base * bufferRate);
  const total = base + buffer;
  $("planResult").textContent = total.toLocaleString("en-IN");
  $("baseDemand").textContent = `${base.toLocaleString("en-IN")} portions`;
  $("bufferDemand").textContent = `${buffer.toLocaleString("en-IN")} portions`;
  $("totalDemand").textContent = `${total.toLocaleString("en-IN")} portions`;
  showToast("Meal plan estimate updated.");
});

function exportCSV() {
  if (!records.length) return showToast("No saved records to export yet.");
  const header = ["Food item", "Prepared portions", "Leftover portions", "Waste (kg)", "Notes", "Date"];
  const lines = records.map(r => [r.name, r.prepared, r.leftover, r.waste, r.notes, formatDate(r.date)]);
  const csv = [header, ...lines].map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "smart-canteen-food-records.csv"; a.click();
  URL.revokeObjectURL(url);
  showToast("CSV report exported.");
}
$("exportBtn").addEventListener("click", exportCSV);
$("insightExport").addEventListener("click", exportCSV);

$("todayLabel").textContent = new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const initialSection = location.hash.replace("#", "");
if (["overview", "inventory", "planner", "insights"].includes(initialSection)) navigate(initialSection);
renderRecords();
