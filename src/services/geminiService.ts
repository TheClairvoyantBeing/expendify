import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptData } from "../types";

export const performOCR = async (base64Image: string): Promise<Partial<ReceiptData>> => {
  const apiKey = localStorage.getItem('gemini_api_key') || import.meta.env.VITE_API_KEY || '';
  
  if (!apiKey) {
    throw new Error("API Key missing. Please set it in Settings.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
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

  const data = JSON.parse(response.text || '{}');
  return {
    ...data,
    items: data.items.map((it: any, idx: number) => ({
      id: `new-${idx}`,
      ...it
    }))
  };
};
