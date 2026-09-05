import Groq from "groq-sdk";
import { ReceiptData } from "../types";
import { parseReceiptLocally } from "./localParserService";

export const parseReceiptText = async (rawText: string): Promise<Partial<ReceiptData>> => {
  const apiKey = localStorage.getItem('groq_api_key') || import.meta.env.VITE_GROQ_API_KEY || '';
  
  if (!apiKey) {
    console.info("No Groq API key configured. Utilizing fast offline heuristic OCR parser.");
    return parseReceiptLocally(rawText);
  }

  try {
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
    console.warn("Groq API parsing failed or unauthenticated, falling back to local heuristic parser:", e);
    return parseReceiptLocally(rawText);
  }
};
