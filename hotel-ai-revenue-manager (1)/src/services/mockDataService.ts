import { db } from "../db/database";

export function generateMockData() {
  const insert = db.prepare(`
    INSERT INTO daily_stats (date, rooms_available, rooms_sold, occupancy_rate, current_price, suggested_price, revenue, price_reasoning)
    VALUES (@date, @rooms_available, @rooms_sold, @occupancy_rate, @current_price, @suggested_price, @revenue, @price_reasoning)
  `);

  const today = new Date();
  const totalRooms = 100;

  const transaction = db.transaction(() => {
    // Generate 30 days of past data and 30 days of future data
    for (let i = -30; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const baseDemand = isWeekend ? 0.8 : 0.5;
      const randomVar = Math.random() * 0.2;
      
      const occupancyRate = Math.min(0.98, Math.max(0.2, baseDemand + randomVar));
      const roomsSold = Math.round(totalRooms * occupancyRate);
      
      const basePrice = 150;
      // Simple dynamic pricing logic for mock data
      let currentPrice = basePrice;
      if (occupancyRate > 0.8) currentPrice *= 1.2;
      if (occupancyRate < 0.4) currentPrice *= 0.8;
      
      // Future data has "suggested" prices
      let suggestedPrice = null;
      let reasoning = null;
      
      if (i >= 0) {
        suggestedPrice = currentPrice;
        // Introduce some variance for suggestions
        if (occupancyRate > 0.7) {
            suggestedPrice = currentPrice * 1.1;
            reasoning = "High demand forecasted due to weekend trends. Recommend increasing price to maximize RevPAR.";
        } else if (occupancyRate < 0.4) {
            suggestedPrice = currentPrice * 0.9;
            reasoning = "Low occupancy forecasted. Lower price to stimulate demand.";
        } else {
            reasoning = "Demand is stable. Maintain current pricing strategy.";
        }
      }

      insert.run({
        date: dateStr,
        rooms_available: totalRooms,
        rooms_sold: roomsSold,
        occupancy_rate: occupancyRate,
        current_price: Math.round(currentPrice),
        suggested_price: suggestedPrice ? Math.round(suggestedPrice) : null,
        revenue: Math.round(roomsSold * currentPrice),
        price_reasoning: reasoning
      });
    }
  });

  transaction();
}
