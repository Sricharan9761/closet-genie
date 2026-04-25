import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { extractClothingAttributes } from '../services/aiService.js';
import { addClothingItem, getAllItems } from '../services/vectorDbService.js';

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});
const upload = multer({ storage });

router.post('/upload', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No image provided" });
        }
        
        const filePath = req.file.path;
        const mimeType = req.file.mimetype;
        const imageUrl = `/uploads/${req.file.filename}`;
        
        const attributes = await extractClothingAttributes(filePath, mimeType);
        
        const item = {
            id: uuidv4(),
            imageUrl,
            ...attributes
        };
        
        await addClothingItem(item, item.id);
        
        res.status(201).json(item);
    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ error: "Failed to process upload" });
    }
});

router.get('/', async (req, res) => {
    try {
        const items = await getAllItems();
        res.json(items);
    } catch (error) {
        console.error("Fetch clothes error:", error);
        res.status(500).json({ error: "Failed to fetch clothes" });
    }
});

export default router;
