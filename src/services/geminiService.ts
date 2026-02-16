import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptData } from "../types";

export const performOCR = async (base64Image: string): Promise<Partial<ReceiptData>> => {
  const apiKey = localStorage.getItem('gemini_api_key') || import.meta.env.VITE_API_KEY || '';
  
  if (!apiKey) {
    throw new Error("API Key missing. Please set it in Settings.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Try Gemini 1.5 Flash (Standard) first, fallback to Pro Vision if needed
  const models = ['gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-1.5-pro'];
  
  let response;
  let lastError;

  for (const model of models) {
    try {
      response = await ai.models.generateContent({
        model: model,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1] || base64Image,
              },
            },
            {
              text: 'Extract all information from this receipt. Be accurate with store names, dates, items, and totals.'
            }
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              storeName: { type: Type.STRING },
              date: { type: Type.STRING },
              time: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    price: { type: Type.NUMBER }
                  },
                  required: ["name", "price"]
                }
              },
              subtotal: { type: Type.NUMBER },
              tax: { type: Type.NUMBER },
              total: { type: Type.NUMBER },
              rawText: { type: Type.STRING }
            },
            required: ["storeName", "items", "total"]
          },
        },
      });
      break; // specific model worked
    } catch (e: any) {
      console.warn(`Model ${model} failed:`, e.message);
      lastError = e;
      if (e.message.includes('404') || e.message.includes('not found')) {
        continue; // Try next model
      }
      throw e; // Throw other errors (like auth) immediately
    }
  }

  if (!response) {
    throw new Error(`All OCR models failed. Last error: ${lastError?.message || 'Unknown error'}`);
  }

  let data;
  try {
    const rawText = response.text;
    // Clean up potential markdown code blocks
    const jsonString = typeof rawText === 'string' ? rawText.replace(/```json/g, '').replace(/```/g, '').trim() : '{}';
    data = JSON.parse(jsonString);
  } catch (e) {
    console.error("Failed to parse Gemini response:", e);
    // Return partial data if possible or throw
    throw new Error("Failed to parse OCR response.");
  }

  return {
    ...data,
    items: Array.isArray(data.items) 
      ? data.items.map((it: any, idx: number) => ({
          ...it,
          id: it.id || `new-${Date.now()}-${idx}` // Ensure unique ID
        })) 
      : [],
    rawText: data.rawText || "Raw text not available via JSON mode."
  };
};
