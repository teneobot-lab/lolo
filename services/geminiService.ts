
import { GoogleGenAI } from "@google/genai";
import { InventoryItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const formatInventoryContext = (items: InventoryItem[]): string => {
  return JSON.stringify(items.map(item => ({
    name: item.name,
    sku: item.sku,
    qty: item.quantity,
    min: item.minLevel,
    price: item.unitPrice,
    val: item.quantity * item.unitPrice,
    cat: item.category,
    loc: item.location
  })));
};

export const getInventoryInsights = async (items: InventoryItem[]): Promise<string> => {
  try {
    const inventoryData = formatInventoryContext(items);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Act as a Warehouse Inventory Analyst. Analyze the following inventory data in JSON format:
        ${inventoryData}

        Provide a concise executive summary (max 300 words) that covers:
        1. Overall stock health (Are we overstocked/understocked?).
        2. Identify top 3 items that need immediate attention (reorder or liquidation).
        3. A quick financial valuation summary.
        
        Format the output as clean Markdown.
      `,
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Failed to generate insights.";
  }
};

export const chatWithInventoryBot = async (
  query: string, 
  items: InventoryItem[]
): Promise<string> => {
  try {
    const inventoryData = formatInventoryContext(items);
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `
          You are "SmartStock Agent", a highly intelligent and capable AI assistant for a warehouse manager.

          **YOUR CAPABILITIES:**
          1. **General Intelligence:** You can answer general questions, solve math problems, write professional emails to suppliers, etc.
          2. **Inventory Expert:** You have real-time access to the warehouse inventory data provided below. 

          **CURRENT INVENTORY CONTEXT (JSON):**
          ${inventoryData}
          
          **GUIDELINES:**
          - Strictly use the provided data for inventory queries.
          - Be professional and concise.
          - Format currency in IDR (Indonesian Rupiah).
        `,
      },
    });

    const response = await chat.sendMessage({ message: query });
    return response.text || "I didn't catch that.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Sorry, I'm having trouble connecting to Gemini.";
  }
};
