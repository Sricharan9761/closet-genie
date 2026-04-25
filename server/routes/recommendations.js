import express from 'express';
import { searchClothing } from '../services/vectorDbService.js';
import { generateOutfitRecommendation } from '../services/aiService.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ error: "Query is required" });
        }

        const relevantItems = await searchClothing(query, 5);
        
        const aiResponse = await generateOutfitRecommendation(query, relevantItems);
        
        const recommendedItems = relevantItems.filter(item => 
            aiResponse.selectedItemIds && aiResponse.selectedItemIds.includes(item.id)
        );
        
        res.json({ 
            recommendation: aiResponse.message, 
            contextItems: recommendedItems 
        });
    } catch (error) {
        console.error("Recommendation error:", error);
        res.status(500).json({ error: "Failed to generate recommendation" });
    }
});

export default router;
