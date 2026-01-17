
import { GoogleGenAI } from "@google/genai";
import { InventoryItem } from "../types";

// Initialize AI client using process.env.API_KEY directly as per @google/genai guidelines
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
  if (!process.env.API_KEY) return "AI Insights unavailable: API Key not configured.";

  try {
    const inventoryData = formatInventoryContext(items);
    // Use ai.models.generateContent with the appropriate model for text analysis tasks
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
    // Correctly accessing the text output from GenerateContentResponse using the .text property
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
  if (!process.env.API_KEY) return "SmartStock Agent unavailable: API Key not configured.";

  try {
    const inventoryData = formatInventoryContext(items);
    // Initialize chat session using the chats.create pattern from the latest SDK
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

    // Use sendMessage to interact with the model within the established chat context
    const response = await chat.sendMessage({ message: query });
    // Directly retrieve the text property from the response object
    return response.text || "I didn't catch that.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Sorry, I'm having trouble connecting to Gemini.";
  }
};
