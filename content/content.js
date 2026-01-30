// content/content.js

let transcript = [];
let chatMessages = [];
let userName = "You";

// Enregistrer un texte dans le transcript
function pushTranscript(personName, text) {
  transcript.push({
    personName: personName === "You" ? userName : personName,
    timestamp: new Date().toISOString(),
    transcriptText: text
  });
  chrome.storage.local.set({ transcript });
}

// Enregistrer un message du chat
function pushChat(personName, text) {
  chatMessages.push({
    personName,
    chatMessageText: text,
    timestamp: new Date().toISOString()
  });
  chrome.storage.local.set({ chatMessages });
}

// Observer les sous-titres
function initCaptionsObserver() {
  const captionsRegion = document.querySelector('div[role="region"][tabindex="0"]');
  if (!captionsRegion) return;

  const observer = new MutationObserver(mutations => {
    mutations.forEach(m => {
      if (m.type === "childList") {
        const text = m.target.textContent.trim();
        if (text) pushTranscript("Participant", text);
      }
    });
  });
  observer.observe(captionsRegion, { childList: true, subtree: true });
}

// Observer le chat
function initChatObserver() {
  const chatContainer = document.querySelector('div[aria-label="Tchat"]');
  if (!chatContainer) return;

  const chatObserver = new MutationObserver(mutations => {
    mutations.forEach(m => {
      if (m.type === "childList") {
        m.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const sender = node.querySelector('span')?.textContent || "Participant";
            const message = node.querySelector('div[role="text"]')?.textContent;
            if (message) pushChat(sender, message);
          }
        });
      }
    });
  });
  chatObserver.observe(chatContainer, { childList: true, subtree: true });
}

// Détection fin de réunion
function initEndMeetingButton() {
  const endButton = document.querySelector('button[aria-label="Quitter l’appel"]');
  if (!endButton) return;

  endButton.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "meeting_ended" });
  });
}

// Demander au background de démarrer la capture audio
function requestAudioCapture() {
  chrome.runtime.sendMessage({ type: "start_audio_capture" });
}

// Initialisation complète
function init() {
  initCaptionsObserver();
  initChatObserver();
  initEndMeetingButton();
  requestAudioCapture();
}

// Attendre que le DOM soit prêt
if (document.readyState === "complete" || document.readyState === "interactive") {
  init();
} else {
  window.addEventListener("DOMContentLoaded", init);
}
