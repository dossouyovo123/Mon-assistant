import fetch from "node-fetch";
import fs from "fs";

async function testBackend() {
  // Fichier audio factice
  const audioPath = "./test_audio.webm"; 
  if (!fs.existsSync(audioPath)) {
    fs.writeFileSync(audioPath, "dummy audio content"); // juste pour tester l'upload
  }

  // Transcription factice
  const payload = {
    transcript: "Salut tout le monde",
    chat: [
      { personName: "Alice", chatMessageText: "Comment ça va?", timestamp: new Date().toISOString() }
    ]
  };

  const formData = new FormData();
  formData.append("audio", fs.createReadStream(audioPath));
  formData.append("transcript", payload.transcript);
  formData.append("chat", JSON.stringify(payload.chat));

  try {
    const res = await fetch("http://localhost:3000/process", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    console.log("Backend response:", data);
  } catch (err) {
    console.error("Erreur:", err);
  }
}

testBackend();
