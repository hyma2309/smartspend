import { GoogleGenAI, Type } from "@google/genai";
import { OCRResult, Category } from '../types';

// Initialize Gemini Client
// CRITICAL CHANGE: Use import.meta.env.VITE_API_KEY for Vite apps
const apiKey = import.meta.env.VITE_API_KEY;

if (!apiKey) {
  console.error("API Key is missing. Make sure VITE_API_KEY is set in your .env file.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const parseReceipt = async (base64Image: string): Promise<OCRResult> => {
  try {
    // Remove header if present (e.g., "data:image/jpeg;base64,")
    const base64Data = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Data
            }
          },
          {
            text: `Analyze this receipt. Extract the merchant name, date (YYYY-MM-DD format), total amount, suggest a category (Food, Travel, Shopping, Utilities, Entertainment, Other), and list items if visible. If date is missing, use today. If uncertain, provide best guess.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            merchant: { type: Type.STRING },
            date: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            category: { type: Type.STRING, enum: Object.values(Category) },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  price: { type: Type.NUMBER }
                }
              }
            }
          },
          required: ["merchant", "amount", "category"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as OCRResult;

  } catch (error) {
    console.error("Gemini Parse Error:", error);
    throw new Error("Failed to parse receipt. Please try again or enter manually.");
  }
};