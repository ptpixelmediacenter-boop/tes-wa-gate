import { GoogleGenAI } from "@google/genai";
import { MessageTone } from "../types";

export const generateDraftMessage = async (
  topic: string,
  tone: MessageTone
): Promise<string> => {
  // API key must be obtained exclusively from process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Write a WhatsApp message about "${topic}". The tone should be ${tone}. Keep it concise, engaging, and suitable for WhatsApp. Do not include subject lines or placeholders like [Your Name] unless necessary.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Could not generate message.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate message using AI.");
  }
};