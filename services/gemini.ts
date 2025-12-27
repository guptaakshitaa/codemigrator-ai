
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

export async function migrateStream(
  legacyCode: string,
  targetLanguage: string,
  onUpdate: (chunk: string) => void
) {
  // Always initialize right before use to ensure the latest API key is utilized
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Please migrate the following legacy code to ${targetLanguage}. 
  Perform the full 5-phase workflow (Analyze, Architecture, Generation, Testing, Verification).
  Present each section clearly using Markdown headers (e.g., ## ANALYSIS, ## ARCHITECTURE, etc.).
  
  LEGACY CODE:
  \`\`\`
  ${legacyCode}
  \`\`\`
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3-pro-preview', // Upgraded for high-quality complex reasoning
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3, // Lower temperature for more stable code generation
      },
    });

    let fullText = '';
    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onUpdate(fullText);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Gemini Stream Error:", error);
    throw error;
  }
}
