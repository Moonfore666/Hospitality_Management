import numpy as np

class DynamicPricing:
    def __init__(self, base_price=150, min_price=100, max_price=300):
        self.base_price = base_price
        self.min_price = min_price
        self.max_price = max_price

    def calculate_price(self, forecasted_demand, capacity=100):
        """
        Calculate dynamic price based on forecasted demand (occupancy).
        Strategy:
        - Low Demand (<40%): Lower price to stimulate demand.
        - Medium Demand (40-70%): Base price.
        - High Demand (70-90%): Increase price (Yield Management).
        - Peak Demand (>90%): Maximize revenue with highest price.
        """
        occupancy_rate = forecasted_demand / capacity
        
        price_multiplier = 1.0
        
        if occupancy_rate < 0.4:
            price_multiplier = 0.85  # Discount
        elif 0.4 <= occupancy_rate < 0.7:
            price_multiplier = 1.0   # Standard
        elif 0.7 <= occupancy_rate < 0.9:
            price_multiplier = 1.2   # Premium
        else:
            price_multiplier = 1.5   # Surge
            
        suggested_price = self.base_price * price_multiplier
        
        # Ensure price is within bounds
        final_price = max(self.min_price, min(self.max_price, suggested_price))
        
        return round(final_price, 2)

    def generate_pricing_schedule(self, forecasts, dates):
        """Generate a pricing schedule for a list of forecasted demands."""
        schedule = []
        for date, demand in zip(dates, forecasts):
            price = self.calculate_price(demand)
            schedule.append({
                "date": str(date),
                "forecasted_demand": demand,
                "suggested_price": price
            })
        return schedule
