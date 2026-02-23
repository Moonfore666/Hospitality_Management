import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
import xgboost as xgb
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import json

class ModelComparator:
    def __init__(self, X, y):
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
        self.models = {
            "Linear Regression": LinearRegression(),
            "Random Forest": RandomForestRegressor(n_estimators=100, random_state=42),
            "XGBoost": xgb.XGBRegressor(objective='reg:squarederror', n_estimators=100, random_state=42)
        }
        self.results = {}

    def train_and_evaluate(self):
        """Train all models and evaluate performance."""
        best_model_name = None
        best_rmse = float('inf')

        for name, model in self.models.items():
            print(f"Training {name}...")
            model.fit(self.X_train, self.y_train)
            predictions = model.predict(self.X_test)
            
            mse = mean_squared_error(self.y_test, predictions)
            rmse = np.sqrt(mse)
            mae = mean_absolute_error(self.y_test, predictions)
            r2 = r2_score(self.y_test, predictions)
            
            self.results[name] = {
                "RMSE": round(rmse, 4),
                "MAE": round(mae, 4),
                "R2": round(r2, 4),
                "predictions": predictions.tolist()[:14]  # Store first 14 for visualization
            }
            
            if rmse < best_rmse:
                best_rmse = rmse
                best_model_name = name

        self.results['best_model'] = best_model_name
        print(f"Best model: {best_model_name} with RMSE: {best_rmse}")
        return self.results

    def save_results(self, filepath='model_results.json'):
        """Save comparison results to JSON."""
        with open(filepath, 'w') as f:
            json.dump(self.results, f, indent=4)
        print(f"Results saved to {filepath}")
