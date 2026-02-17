
import { GoogleGenAI, Type } from "@google/genai";
import { Item, Party } from "../types";

// Fix: Standardized GoogleGenAI initialization as per guidelines
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

export const parseSmartBillingText = async (text: string, items: Item[], parties: Party[]) => {
  const model = 'gemini-3-flash-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: `Analyze this billing request: "${text}". 
    Existing items: ${JSON.stringify(items.map(i => ({ name: i.name, price: i.price, id: i.id })))}. 
    Existing parties: ${JSON.stringify(parties.map(p => ({ name: p.name, id: p.id })))}.
    Extract the party and items with quantities.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          partyId: { type: Type.STRING, description: "ID of matching party" },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                itemId: { type: Type.STRING },
                quantity: { type: Type.NUMBER },
                price: { type: Type.NUMBER }
              },
              required: ["itemId", "quantity"]
            }
          }
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return null;
  }
};

export const getBusinessInsights = async (invoices: any[], items: any[]) => {
  const model = 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model,
    contents: `Based on this sales data: ${JSON.stringify(invoices)} and stock data: ${JSON.stringify(items)}, provide 3 short bullet points of strategic business advice.`,
  });
  return response.text;
};
