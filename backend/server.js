import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import { transcribeAudio } from "./whisper.js";
import { summarizeTranscript } from "./summarizer.js";
import 'dotenv/config';

dotenv.config();
 

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

// Multer pour recevoir audio
const upload = multer({ dest: "uploads/" });

app.post("/process", upload.single("audio"), async (req, res) => {
  try {
    const { transcript, chat } = req.body;
    let audioFile = req.file ? req.file.path : null;

    let fullTranscript = transcript;

    // Si audio présent, on complète avec Whisper
    if (audioFile) {
      const audioTranscript = await transcribeAudio(audioFile);
      fullTranscript += "\n" + audioTranscript;
      fs.unlinkSync(audioFile); // supprime le fichier audio après traitement
    }

    // Génération résumé structuré via GPT
    const aiSummary = await summarizeTranscript(fullTranscript, chat);

    res.json(aiSummary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`Backend running on http://localhost:${process.env.PORT || 3000}`)
);
