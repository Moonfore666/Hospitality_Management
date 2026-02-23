import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder

class DataProcessor:
    def __init__(self, file_path):
        self.file_path = file_path
        self.data = None
        self.scaler = StandardScaler()
        self.encoders = {}

    def load_data(self):
        """Load data from CSV (simulating hotel-revman structure)."""
        # In a real scenario, this would load the actual CSV
        # self.data = pd.read_csv(self.file_path)
        print(f"Loading data from {self.file_path}...")
        
        # Mock data creation for demonstration if file doesn't exist
        dates = pd.date_range(start='2023-01-01', end='2023-12-31')
        self.data = pd.DataFrame({
            'date': dates,
            'rooms_sold': np.random.randint(50, 100, size=len(dates)),
            'adr': np.random.uniform(100, 200, size=len(dates)),
            'day_of_week': dates.dayofweek,
            'is_weekend': dates.dayofweek.isin([5, 6]).astype(int),
            'month': dates.month,
            'competitor_price': np.random.uniform(90, 210, size=len(dates))
        })
        return self.data

    def preprocess(self):
        """Clean data and handle missing values."""
        if self.data is None:
            raise ValueError("Data not loaded.")
        
        # Handle missing values
        self.data.fillna(method='ffill', inplace=True)
        
        # Feature Engineering
        # 1. Lag Features (Previous day's occupancy)
        self.data['lag_1'] = self.data['rooms_sold'].shift(1)
        self.data['lag_7'] = self.data['rooms_sold'].shift(7)
        
        # 2. Rolling Means (7-day trend)
        self.data['rolling_mean_7'] = self.data['rooms_sold'].rolling(window=7).mean()
        
        # Drop NaN created by lag/rolling
        self.data.dropna(inplace=True)
        
        print("Data preprocessing complete.")
        return self.data

    def get_features_targets(self):
        """Split into X (features) and y (target: rooms_sold)."""
        features = ['day_of_week', 'is_weekend', 'month', 'competitor_price', 'lag_1', 'lag_7', 'rolling_mean_7']
        target = 'rooms_sold'
        
        X = self.data[features]
        y = self.data[target]
        
        return X, y
