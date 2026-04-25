import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import clothesRoutes from './routes/clothes.js';
import recommendationsRoutes from './routes/recommendations.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(uploadsDir));

app.use('/api/clothes', clothesRoutes);
app.use('/api/recommendations', recommendationsRoutes);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
