import Groq from "groq-sdk";
import { ReceiptData } from "../types";

export const parseReceiptText = async (rawText: string): Promise<Partial<ReceiptData>> => {
  const apiKey = localStorage.getItem('groq_api_key') || import.meta.env.VITE_GROQ_API_KEY || '';
  
  if (!apiKey) {
    throw new Error("Groq API Key missing. Please set it in Settings.");
  }

  const groq = new Groq({ apiKey, dangerouslyAllowBrowser: true });

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `You are a receipt parsing assistant. Extract structured data from the raw OCR text provided below.
Return strictly valid JSON matching this schema:
{
  "storeName": "string or 'Unknown Store'",
  "date": "string (MM/DD/YYYY) or today's date",
  "time": "string or ''",
  "items": [{ "name": "string", "price": number }],
  "subtotal": number,
  "tax": number,
  "total": number
}
If items are unclear, infer best guess or omit. Ensure total is accurate.`
      },
      {
        role: "user",
        content: rawText
      }
    ],
    model: "llama-3.3-70b-versatile",
    response_format: { type: "json_object" }
  });

  const content = completion.choices?.[0]?.message?.content || '{}';
  
  try {
    const data = JSON.parse(content);
    return {
      ...data,
      items: Array.isArray(data.items) 
        ? data.items.map((it: any, idx: number) => ({
            ...it,
            id: `groq-${Date.now()}-${idx}`
          })) 
        : [],
      rawText: rawText
    };
  } catch (e) {
    console.error("Failed to parse Groq response:", e);
    throw new Error("Failed to parse receipt data from Groq.");
  }
};
