import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: "Say hello",
        });
        console.log("Success with gemini-2.0-flash:", response.text);
    } catch (e) {
        console.error("Failed with gemini-2.0-flash:", e);
    }
}
run();
