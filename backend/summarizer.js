import OpenAI from "openai";

let openai = null;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

export async function summarizeTranscript(transcript, chat) {
  if (!openai) {
    throw new Error("IA indisponible (pas de clé API)");
  }

  const prompt = `
Tu es un assistant IA pour générer un compte rendu structuré de réunion.

Transcription :
${transcript}

Chat :
${chat ? JSON.stringify(chat) : "aucun"}

Format JSON :
{
  "resume": "...",
  "points_cles": [],
  "actions": []
}
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3
  });

  const text = completion.choices[0].message.content;

  return JSON.parse(text);
}
