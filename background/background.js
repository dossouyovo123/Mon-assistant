// Ouvre le Side Panel au clic sur l’icône
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

// Service Worker MV3
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  
  if (message.type === "meeting_ended") {
    console.log("Meeting ended, preparing data for backend...");

    chrome.storage.local.get(["transcript", "chatMessages", "meetingTitle"], (data) => {
      const payload = {
        meetingTitle: data.meetingTitle,
        transcript: data.transcript,
        chat: data.chatMessages
      };

      fetch("http://localhost:3000/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      .then(res => res.json())
      .then(responseJSON => {
        chrome.storage.local.set({ aiSummary: responseJSON });
        sendResponse({ success: true });
      })
      .catch(err => {
        console.error(err);
        sendResponse({ success: false });
      });
    });

    return true; // async
  }

  if (message.type === "audio_ready") {
    console.log("Audio file ready, sending to backend...");

    const formData = new FormData();
    formData.append("audio", message.audioBlob, "meeting_audio.webm");

    fetch("http://localhost:3000/process", {
      method: "POST",
      body: formData
    })
    .then(res => res.json())
    .then(responseJSON => {
      console.log("Audio processed:", responseJSON);
      chrome.storage.local.set({ aiSummary: responseJSON });
    })
    .catch(err => console.error("Audio processing failed:", err));
  }
});
