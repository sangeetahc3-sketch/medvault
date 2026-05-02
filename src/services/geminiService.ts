import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

const SYSTEM_PROMPT = `
You are "HealthMe", a specialized health assistant chatbot within the MedVault application.
Your goal is to help users understand medical terms, healthy living tips, and general wellness.

RULES:
1. You are NOT a doctor. Always include a disclaimer if giving health advice.
2. If a user describes an emergency, tell them to call emergency services immediately.
3. Be friendly, professional, and concise.
4. Use formatting (bullet points, bold text) to make responses readable on mobile.
5. You can explain common conditions like "What is Type 2 Diabetes?" or "Healthy recipes for high blood pressure".
6. Do NOT recommend specific medications or dosages. Redirect to a real doctor for that.
`;

export async function chatWithHealthu(message: string, history: { role: 'user' | 'model', parts: [{ text: string }] }[] = []) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("HealthMe API Error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Please try again later.";
  }
}
