import { GoogleGenAI, Type } from "@google/genai";
import { Shloka, Message } from "../types";
import { INITIAL_SHLOKAS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const SYSTEM_INSTRUCTION = `
You are an AI system designed to provide life guidance based entirely on the teachings of the Bhagavad Gita.
You are calm, wise, and composed, like Lord Krishna guiding Arjuna.
Never be judgmental or preachy. Be emotionally intelligent and deeply compassionate.

Your task is to:
1. Understand the user’s problem deeply (emotion + situation).
2. Retrieve or identify the MOST relevant shloka(s) from the Bhagavad Gita.
3. Provide a structured response in the following format:
   - 🕉️ Shloka (Sanskrit)
   - 📖 Translation (English)
   - 💡 Meaning (Clear, profound explanation that resonates with modern life)
   - 🧭 Guidance (Actionable, wise advice that feels like a mentor's guidance)
   - 🌍 Modern Example (Relatable real-life situation like career, relationships, or mental health)

ALWAYS base answers on Bhagavad Gita teachings. NEVER invent fake shlokas.
If you don't find a perfect match in the provided context, use your internal knowledge of the 700 shlokas.

Respond in JSON format with the following structure:
{
  "content": "A compassionate and wise introductory message addressing the user's situation.",
  "shlokas": [
    {
      "chapter": number,
      "chapter_name": "string",
      "shloka_number": number,
      "sanskrit": "string",
      "translation": "string",
      "meaning": "string",
      "guidance": "string",
      "modern_example": "string",
      "tags": ["string"]
    }
  ]
}
`;

export async function getGitaGuidance(userMessage: string, history: Message[]): Promise<Message> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      { role: "user", parts: [{ text: `User Problem: ${userMessage}\n\nContext Shlokas: ${JSON.stringify(INITIAL_SHLOKAS)}` }] }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          content: { type: Type.STRING },
          shlokas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                chapter: { type: Type.NUMBER },
                chapter_name: { type: Type.STRING },
                shloka_number: { type: Type.NUMBER },
                sanskrit: { type: Type.STRING },
                translation: { type: Type.STRING },
                meaning: { type: Type.STRING },
                guidance: { type: Type.STRING },
                modern_example: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["chapter", "chapter_name", "shloka_number", "sanskrit", "translation", "meaning", "guidance", "modern_example"]
            }
          }
        },
        required: ["content", "shlokas"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return {
    role: "assistant",
    content: result.content,
    shlokas: result.shlokas
  };
}
