import "./offscreen.js"; // Capture audio

let transcript = [];
let chatMessages = [];
let userName = "You";

function pushTranscript(personName, text) {
  transcript.push({
    personName: personName === "You" ? userName : personName,
    timestamp: new Date().toISOString(),
    transcriptText: text
  });
  chrome.storage.local.set({ transcript });
}

function pushChat(personName, text) {
  chatMessages.push({
    personName,
    chatMessageText: text,
    timestamp: new Date().toISOString()
  });
  chrome.storage.local.set({ chatMessages });
}

// Quick win: MutationObserver sur sous-titres
const observerConfig = { childList: true, subtree: true };
const captionsRegion = document.querySelector('div[role="region"][tabindex="0"]');
if (captionsRegion) {
  const observer = new MutationObserver(mutations => {
    mutations.forEach(m => {
      if (m.type === "childList") {
        const text = m.target.textContent;
        if (text) pushTranscript("Participant", text);
      }
    });
  });
  observer.observe(captionsRegion, observerConfig);
}

// Détecte la fin de réunion
const endButton = document.querySelector('button[aria-label="Quitter l’appel"]');
if (endButton) {
  endButton.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "meeting_ended" });
  });
}

// --- Audio capture ---
async function startAudioCapture() {
  try {
    const stream = await chrome.tabCapture.capture({ audio: true, video: false });
    const mediaRecorder = new MediaRecorder(stream);
    const chunks = [];

    mediaRecorder.ondataavailable = e => chunks.push(e.data);
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      // Envoi au service worker
      chrome.runtime.sendMessage({ type: "audio_ready", audioBlob: blob });
    };

    mediaRecorder.start();
    // Stop automatiquement au bout de 5 heures max
    setTimeout(() => mediaRecorder.stop(), 5 * 60 * 60 * 1000);
  } catch (err) {
    console.error("Audio capture failed:", err);
  }
}

startAudioCapture();
