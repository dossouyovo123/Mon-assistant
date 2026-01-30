// sidepanel/panel.js

function renderSummary(summary) {
  const resumeEl = document.getElementById("resume");
  const pointsEl = document.getElementById("points");
  const actionsEl = document.getElementById("actions");

  if (!summary) {
    resumeEl.innerText = "Chargement du résumé...";
    pointsEl.innerHTML = "";
    actionsEl.innerHTML = "";
    return;
  }

  // Résumé
  resumeEl.innerText = summary.resume || "";

  // Points clés
  pointsEl.innerHTML = "";
  (summary.points_cles || []).forEach(p => {
    const li = document.createElement("li");
    li.innerText = p;
    pointsEl.appendChild(li);
  });

  // Actions
  actionsEl.innerHTML = "";
  (summary.actions || []).forEach(a => {
    const li = document.createElement("li");
    li.innerText = a;
    actionsEl.appendChild(li);
  });
}

// Chargement initial dès ouverture du panel
chrome.storage.local.get("aiSummary", data => {
  renderSummary(data.aiSummary);
});

// Écoute les mises à jour si backend renvoie plus tard
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.aiSummary) {
    renderSummary(changes.aiSummary.newValue);
  }
});
