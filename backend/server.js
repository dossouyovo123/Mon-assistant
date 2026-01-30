import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

const upload = multer({ dest: "uploads/" });

// 🔁 Fallback IA : résumé factice
function fallbackSummary(transcript, chat) {
  return {
    resume: "Résumé généré en mode fallback (IA indisponible).",
    points_cles: transcript
      ? transcript.split("\n").filter(Boolean).slice(0, 3)
      : ["Point 1", "Point 2", "Point 3"],
    actions: ["Action A", "Action B", "Action C"]
  };
}

app.post("/process", upload.single("audio"), (req, res) => {
  try {
    const { transcript, chat } = req.body;
    let audioFile = req.file ? req.file.path : null;

    if (audioFile) fs.unlinkSync(audioFile); // supprime fichier audio

    const aiSummary = fallbackSummary(transcript, chat);

    console.log("⚡ Résumé renvoyé (fallback):", aiSummary);

    res.json(aiSummary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend fallback running at http://localhost:${PORT}`));
