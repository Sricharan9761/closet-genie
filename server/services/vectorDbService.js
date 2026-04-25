import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

class MockEmbeddings {
    async embedDocuments(documents) {
        return documents.map(() => Array(768).fill(0.1));
    }
    async embedQuery(document) {
        return Array(768).fill(0.1);
    }
}

const withRetry = async (fn, retries = 3, delayMs = 2000) => {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (i === retries - 1) throw error;
            console.warn(`Embedding request failed. Retrying in ${delayMs}ms... (Attempt ${i + 1}/${retries})`);
            await new Promise(resolve => setTimeout(resolve, delayMs));
        }
    }
};

class GenAIEmbeddings {
    constructor(apiKey) {
        this.ai = new GoogleGenAI({ apiKey });
    }
    async embedDocuments(documents) {
        return Promise.all(documents.map(doc => this.embedQuery(doc)));
    }
    async embedQuery(document) {
        const response = await withRetry(() => this.ai.models.embedContent({
            model: 'gemini-embedding-2',
            contents: document,
        }));
        return response.embeddings[0].values;
    }
}

let embeddings;

export const initVectorStore = () => {
    if (embeddings) return;
    
    try {
        if (process.env.GEMINI_API_KEY) {
            embeddings = new GenAIEmbeddings(process.env.GEMINI_API_KEY);
        } else {
            console.warn("GEMINI_API_KEY not found. Using MockEmbeddings for development.");
            embeddings = new MockEmbeddings();
        }
    } catch (error) {
        console.warn("Error initializing Google Embeddings. Using MockEmbeddings.", error);
        embeddings = new MockEmbeddings();
    }
};

const cosineSimilarity = (v1, v2) => {
    let dot = 0, norm1 = 0, norm2 = 0;
    for (let i = 0; i < v1.length; i++) {
        dot += v1[i] * v2[i];
        norm1 += v1[i] * v1[i];
        norm2 += v2[i] * v2[i];
    }
    return dot / (Math.sqrt(norm1) * Math.sqrt(norm2));
};

// Simple file-backed store
const storePath = path.join(process.cwd(), 'store.json');
let store = [];
try {
    if (fs.existsSync(storePath)) {
        store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
    }
} catch (e) {
    console.warn("Failed to load store:", e);
}

const saveStore = () => {
    try {
        fs.writeFileSync(storePath, JSON.stringify(store));
    } catch (e) {
        console.error("Failed to save store:", e);
    }
};

export const addClothingItem = async (item, id) => {
    initVectorStore();
    const text = `A ${item.color} ${item.style} ${item.type}. ${item.description || ''}`;
    const [vector] = await embeddings.embedDocuments([text]);
    
    store.push({
        id,
        text,
        vector,
        metadata: item
    });
    saveStore();
};

export const searchClothing = async (query, k = 3) => {
    initVectorStore();
    const queryVector = await embeddings.embedQuery(query);
    
    const scored = store.map(doc => ({
        ...doc,
        score: cosineSimilarity(queryVector, doc.vector)
    }));
    
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, k).map(doc => doc.metadata);
};

export const getAllItems = async () => {
    return store.map(doc => doc.metadata);
};
