let token = "";
const $ = id => document.getElementById(id);
async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}
$("loginBtn").addEventListener("click", async () => {
  $("loginMessage").textContent = "";
  try {
    const r = await fetch("/api/admin/login", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ password: $("password").value }) });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "Login failed.");
    token = data.token; $("loginPanel").hidden = true; $("dashboard").hidden = false;
    await loadDashboard();
  } catch (e) { $("loginMessage").textContent = e.message; }
});
async function loadDashboard() {
  const orders = await api("/api/admin/orders");
  $("orders").innerHTML = orders.length ? orders.map(o => `
    <article class="order-card">
      <div class="order-top"><div><h3>${escapeHtml(o.customerName)} · ${escapeHtml(o.phone || "No phone")}</h3><div class="order-meta">Pickup code: <b>${o.pickupCode}</b><br>${new Date(o.createdAt).toLocaleString()} · ${escapeHtml(o.printType)} · ${escapeHtml(o.sides)} · Copies: ${o.copies}</div></div><span class="status">${escapeHtml(o.status)}</span></div>
      <div class="order-files">${o.files.map(f => `<a href="${f.url}" target="_blank" rel="noopener">${escapeHtml(f.name)}</a>`).join("")}</div>
      ${o.notes ? `<p class="order-meta">Note: ${escapeHtml(o.notes)}</p>` : ""}
      <div class="order-actions"><select data-status="${o.id}">${["New","Printing","Ready","Completed","Cancelled"].map(s => `<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select><button class="secondary-btn" data-save="${o.id}">Update status</button></div>
    </article>`).join("") : `<div class="empty">No orders yet. New customer orders will appear here.</div>`;
  document.querySelectorAll("[data-save]").forEach(btn => btn.addEventListener("click", async () => {
    const id = btn.dataset.save, status = document.querySelector(`[data-status="${id}"]`).value;
    try { await api(`/api/admin/orders/${id}`, { method:"PATCH", body:JSON.stringify({status}) }); await loadDashboard(); }
    catch(e) { alert(e.message); }
  }));
  const rates = await api("/api/admin/settings");
  $("rateBw").value = rates.bw; $("rateColour").value = rates.colour; $("rateAadhaar").value = rates.aadhaar;
}
function escapeHtml(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
$("refreshBtn").addEventListener("click", () => loadDashboard().catch(e => alert(e.message)));
$("saveRates").addEventListener("click", async () => {
  try {
    await api("/api/admin/settings", { method:"PUT", body:JSON.stringify({bw:$("rateBw").value, colour:$("rateColour").value, aadhaar:$("rateAadhaar").value}) });
    $("rateMessage").textContent = "Rates saved.";
  } catch(e) { $("rateMessage").textContent = e.message; }
});