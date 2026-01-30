// background/background.js

// 🔹 Ouvrir le Side Panel au clic et injecter un résumé test
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id });

    // TEST : mettre un résumé factice directement dans storage pour vérifier l'affichage
    chrome.storage.local.set({
      aiSummary: {
        resume: "Résumé test affiché !",
        points_cles: ["Point A", "Point B", "Point C"],
        actions: ["Action 1", "Action 2", "Action 3"]
      }
    });
  }
});

// 🔹 Écoute messages des content scripts
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  // Démarrer capture audio
  if (message.type === "start_audio_capture") {
    if (!await chrome.offscreen.hasDocument()) {
      await chrome.offscreen.createDocument({
        url: "offscreen.html",
        reasons: ["USER_MEDIA"],
        justification: "Capture audio Google Meet"
      });
    }
    sendResponse({ success: true });
    return true;
  }

  // Fin de réunion
  if (message.type === "meeting_ended") {
    chrome.storage.local.get(["transcript", "chatMessages", "meetingTitle"], async (data) => {
      const formData = new FormData();
      formData.append("meetingTitle", data.meetingTitle || "");
      formData.append("transcript", data.transcript || "");
      formData.append("chat", JSON.stringify(data.chatMessages || []));

      try {
        const res = await fetch("http://localhost:3000/process", { method: "POST", body: formData });
        const json = await res.json();
        chrome.storage.local.set({ aiSummary: json });
        sendResponse({ success: true });
      } catch (err) {
        console.error("Erreur backend (meeting_ended):", err);
        sendResponse({ success: false });
      }
    });
    return true;
  }

  // Audio prêt
  if (message.type === "audio_ready") {
    const formData = new FormData();
    formData.append("audio", message.audioBlob, "meeting_audio.webm");

    try {
      const res = await fetch("http://localhost:3000/process", { method: "POST", body: formData });
      const json = await res.json();
      chrome.storage.local.set({ aiSummary: json });
      console.log("Résumé IA reçu (audio)", json);
    } catch (err) {
      console.error("Erreur backend (audio):", err);
    }
  }
});
