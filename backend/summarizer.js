import OpenAI from "openai";
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});
export async function summarizeTranscript(transcript, chat) {
  const prompt = `
Tu es un assistant IA pour générer un compte rendu structuré de réunion.
Voici la transcription de la réunion :
${transcript}

Voici le chat :
${chat ? JSON.stringify(chat) : "aucun chat"}

Réponds au format JSON :
{
  "resume": "...",
  "points_cles": ["..."],
  "actions": ["..."]
}
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3
  });

  const text = completion.choices[0].message.content;

  try {
    return JSON.parse(text);
  } catch {
    return { resume: text, points_cles: [], actions: [] };
  }
}
