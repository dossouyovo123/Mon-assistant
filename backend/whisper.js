import fs from "fs";
import OpenAI from "openai";

let openai = null;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

export async function transcribeAudio(filePath) {
  if (!openai) {
    console.warn("⚠️ Whisper indisponible (pas de clé API)");
    return "[Transcription audio indisponible]";
  }

  const fileStream = fs.createReadStream(filePath);

  const response = await openai.audio.transcriptions.create({
    file: fileStream,
    model: "whisper-1"
  });

  return response.text;
}
