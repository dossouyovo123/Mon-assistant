chrome.storage.local.get("aiSummary", data => {
  if (!data.aiSummary) return;

  document.getElementById("resume").innerText = data.aiSummary.resume;
  const pointsEl = document.getElementById("points");
  data.aiSummary.points_cles.forEach(p => {
    const li = document.createElement("li"); li.innerText = p; pointsEl.appendChild(li);
  });
  const actionsEl = document.getElementById("actions");
  data.aiSummary.actions.forEach(a => {
    const li = document.createElement("li"); li.innerText = a; actionsEl.appendChild(li);
  });
});
