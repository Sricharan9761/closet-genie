import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const models = [
        'gemini-1.5-flash',
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-2.0-flash-lite',
        'gemini-flash-latest'
    ];
    for (const model of models) {
        try {
            const response = await ai.models.generateContent({
                model,
                contents: "Say hi",
            });
            console.log("Success with", model, response.text);
        } catch (e) {
            console.error("Failed with", model, e.status, e.message.substring(0, 50));
        }
    }
}
run();
