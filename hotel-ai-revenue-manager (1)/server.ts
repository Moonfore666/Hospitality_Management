import express from "express";
import { createServer as createViteServer } from "vite";
import { db, initDb } from "./src/db/database";
import { generateMockData } from "./src/services/mockDataService";

import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database
  initDb();
  
  // Check if data exists, if not seed it
  const count = db.prepare('SELECT COUNT(*) as count FROM daily_stats').get() as { count: number };
  if (count.count === 0) {
    console.log("Seeding database with mock data...");
    generateMockData();
  }

  app.use(express.json());

  // API Routes
  app.get("/api/stats", (req, res) => {
    const stats = db.prepare('SELECT * FROM daily_stats ORDER BY date ASC').all();
    res.json(stats);
  });

  app.get("/api/pricing/recommendations", (req, res) => {
    // In a real scenario, this would call the Python model
    // For now, we return the pre-calculated suggestions from the DB
    const recommendations = db.prepare(`
      SELECT date, occupancy_rate, current_price, suggested_price, price_reasoning 
      FROM daily_stats 
      WHERE date >= date('now') 
      ORDER BY date ASC 
      LIMIT 14
    `).all();
    res.json(recommendations);
  });

  app.post("/api/ai/simulate", async (req, res) => {
    const { priceAdjustment, occupancyChange, revenueChange } = req.body;
    
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("No API Key");
      }

      const prompt = `
        You are an expert Revenue Manager for a luxury hotel.
        We are simulating a pricing strategy change.
        
        Scenario:
        - Price Adjustment: ${priceAdjustment}%
        - Projected Occupancy Change: ${occupancyChange}%
        - Projected Revenue Change: ${revenueChange}%
        
        Explain the behavioral economics behind this outcome. Why did customers react this way? 
        Use terms like "price elasticity", "consumer surplus", "booking velocity", or "perceived value".
        Keep it professional, concise (max 3 sentences), and insightful.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({ explanation: response.text });
    } catch (error) {
      console.log("AI Generation failed or no key, using fallback.");
      // Fallback logic if AI fails or no key
      let fallback = "";
      if (priceAdjustment > 0) {
        fallback = `Increasing prices by ${priceAdjustment}% targets price-insensitive business travelers but risks alienating leisure guests. The model predicts that while booking volume drops, the higher ADR compensates, resulting in a net revenue change of ${revenueChange}%.`;
      } else {
        fallback = `Decreasing prices by ${Math.abs(priceAdjustment)}% is simulated to trigger a demand surge from budget-conscious travelers. Occupancy is projected to rise, capturing market share from competitors.`;
      }
      res.json({ explanation: fallback });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
