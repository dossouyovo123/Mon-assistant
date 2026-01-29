async function startAudioCapture() {
  try {
    const stream = await chrome.tabCapture.capture({ audio: true, video: false });
    const mediaRecorder = new MediaRecorder(stream);
    const chunks = [];

    mediaRecorder.ondataavailable = e => chunks.push(e.data);
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      chrome.runtime.sendMessage({ type: "audio_ready", audioBlob: blob });
    };

    mediaRecorder.start();

    // Stop automatiquement au bout de 5 heures max pour sécurité
    setTimeout(() => mediaRecorder.stop(), 5 * 60 * 60 * 1000);
  } catch (err) {
    console.error("Audio capture failed:", err);
  }
}

startAudioCapture();
