const form = document.getElementById("orderForm");
const filesInput = document.getElementById("documents");
const fileList = document.getElementById("fileList");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

filesInput.addEventListener("change", () => {
  const files = [...filesInput.files];
  fileList.textContent = files.length ? files.map(f => `${f.name} (${(f.size/1024/1024).toFixed(1)} MB)`).join(" · ") : "";
  if (files.length > 8) message.textContent = "Please select no more than 8 files.";
  else if (files.some(f => f.size > 15 * 1024 * 1024)) message.textContent = "Each file must be under 15 MB.";
  else message.textContent = "";
});
form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!filesInput.files.length) return message.textContent = "Please choose at least one file.";
  if (filesInput.files.length > 8 || [...filesInput.files].some(f => f.size > 15*1024*1024)) return;
  submitBtn.disabled = true; submitBtn.textContent = "Sending order...";
  message.textContent = "";
  try {
    const data = new FormData(form);
    [...filesInput.files].forEach(f => data.append("documents", f));
    const response = await fetch("/api/orders", { method: "POST", body: data });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Order could not be sent.");
    form.reset(); fileList.textContent = "";
    message.textContent = `Order received! Your pickup code is ${result.pickupCode}. Show this code at Goldan Studio.`;
  } catch (err) { message.textContent = err.message; }
  finally { submitBtn.disabled = false; submitBtn.innerHTML = 'Place print order <span>→</span>'; }
});