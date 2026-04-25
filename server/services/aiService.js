import { GoogleGenAI } from '@google/genai';
import fs from 'fs';

let ai;
export const initAi = () => {
    if (ai) return;
    if (process.env.GEMINI_API_KEY) {
        ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } else {
        console.warn("GEMINI_API_KEY not found. Using Mock AI Service.");
    }
};

const fileToGenerativePart = (filePath, mimeType) => {
    return {
        inlineData: {
            data: Buffer.from(fs.readFileSync(filePath)).toString("base64"),
            mimeType
        },
    };
};

const withRetry = async (fn, retries = 3, delayMs = 2000) => {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (i === retries - 1) throw error;
            console.warn(`AI request failed. Retrying in ${delayMs}ms... (Attempt ${i + 1}/${retries})`);
            await new Promise(resolve => setTimeout(resolve, delayMs));
        }
    }
};

export const extractClothingAttributes = async (filePath, mimeType) => {
    initAi();
    if (!ai) {
        return {
            type: "Shirt",
            color: "Blue",
            style: "Casual",
            description: "A comfortable blue casual shirt."
        };
    }

    try {
        const imagePart = fileToGenerativePart(filePath, mimeType);
        const prompt = `Analyze this clothing item and return a JSON object with the following fields: 
        "type" (e.g. shirt, pants, jacket, shoes, dress, etc), 
        "color" (dominant color), 
        "style" (e.g. casual, formal, sporty, vintage, etc), 
        "description" (a brief 1 sentence description of the item).
        Respond ONLY with the raw JSON object, no markdown blocks.`;

        const response = await withRetry(() => ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [prompt, imagePart],
        }));

        const text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
    } catch (error) {
        console.error("AI extraction error:", error);
        throw new Error("Failed to process image with AI");
    }
};

export const generateOutfitRecommendation = async (query, contextItems) => {
    initAi();
    if (!ai) {
        return {
            message: "Based on your wardrobe, I recommend wearing your Blue Casual Shirt. It perfectly matches the occasion and current trends.",
            selectedItemIds: contextItems && contextItems.length > 0 ? [contextItems[0].id] : []
        };
    }

    try {
        let contextText = "The wardrobe is currently empty.";
        if (contextItems && contextItems.length > 0) {
            contextText = contextItems.map(item => `- ID: ${item.id} | ${item.color} ${item.style} ${item.type}: ${item.description}`).join('\n');
        }
        
        const prompt = `You are an expert AI Wardrobe Assistant. The user has asked for outfit advice: "${query}".
        
Here are relevant items from their wardrobe:
${contextText}

Generate a personalized outfit recommendation. Try to suggest combinations using the items provided in the wardrobe context if they match the query. If there aren't enough suitable items, suggest what kind of clothing they could pair with what they have. 
If the user is simply greeting you, saying thank you, or making general conversation without asking for fashion advice, just respond naturally and politely without recommending any specific outfit.
If the user asks an off-topic question unrelated to clothing, fashion, styling, or their wardrobe (e.g., math, coding, general trivia), politely decline to answer and remind them that your expertise is strictly limited to wardrobe styling.
Be friendly, stylish, and keep your response concise (medium length, around 2-3 short paragraphs maximum). Format your response clearly using markdown.

Respond ONLY with a JSON object in this exact format, with no markdown blocks around the JSON:
{
    "message": "Your formatted markdown response here...",
    "selectedItemIds": ["ID1", "ID2"] // Include the IDs of the specific items you recommended
}`;

        const response = await withRetry(() => ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        }));

        const text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
    } catch (error) {
        console.error("AI recommendation error details:", error);
        throw new Error("Failed to generate recommendation");
    }
};
