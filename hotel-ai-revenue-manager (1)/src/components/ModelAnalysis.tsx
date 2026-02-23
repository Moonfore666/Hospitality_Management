import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { CheckCircle, TrendingUp, AlertTriangle } from 'lucide-react';

interface ModelMetrics {
  RMSE: number;
  MAE: number;
  R2: number;
  predictions: number[];
}

interface PricingSchedule {
  date: string;
  forecasted_demand: number;
  suggested_price: number;
}

interface AnalysisData {
  model_comparison: Record<string, ModelMetrics | string>;
  pricing_schedule: PricingSchedule[];
  feature_importance: { name: string; value: number }[];
}

export default function ModelAnalysis() {
  const [data, setData] = useState<AnalysisData | null>(null);

  useEffect(() => {
    fetch('/model_results.json')
      .then(res => res.json())
      .then(setData);
  }, []);

  if (!data) return <div className="p-8 text-center text-slate-500">Loading Analysis Results...</div>;

  const models = Object.keys(data.model_comparison).filter(k => k !== 'best_model');
  const bestModel = data.model_comparison['best_model'] as string;
  
  const comparisonData = models.map(model => ({
    name: model,
    RMSE: (data.model_comparison[model] as ModelMetrics).RMSE,
    MAE: (data.model_comparison[model] as ModelMetrics).MAE,
    R2: (data.model_comparison[model] as ModelMetrics).R2,
  }));

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Model Comparison & Selection</h2>
          <p className="text-slate-500 text-sm">Evaluating Linear Regression, Random Forest, and XGBoost performance.</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg border border-emerald-100">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">Selected: {bestModel}</span>
        </div>
      </div>

      {/* Metrics Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Error Metrics (Lower is Better)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Legend />
                <Bar dataKey="RMSE" fill="#6366f1" radius={[4, 4, 0, 0]} name="RMSE (Root Mean Sq Error)" />
                <Bar dataKey="MAE" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="MAE (Mean Abs Error)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Feature Importance</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data.feature_importance}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 0.5]} tick={false} axisLine={false} />
                <Radar name="Importance" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pricing Schedule */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-6 text-slate-800 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-500" />
          Generated Dynamic Pricing Schedule (Next 14 Days)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3 rounded-l-lg">Date</th>
                <th className="px-6 py-3">Forecasted Demand</th>
                <th className="px-6 py-3">Suggested Price</th>
                <th className="px-6 py-3 rounded-r-lg">Strategy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.pricing_schedule.map((item, idx) => {
                let strategy = "Standard";
                let color = "text-slate-500 bg-slate-100";
                if (item.suggested_price > 150) {
                  strategy = "Yield Max (High Demand)";
                  color = "text-emerald-700 bg-emerald-100";
                } else if (item.suggested_price < 150) {
                  strategy = "Stimulate (Low Demand)";
                  color = "text-amber-700 bg-amber-100";
                }

                return (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{item.date}</td>
                    <td className="px-6 py-4">{item.forecasted_demand} rooms</td>
                    <td className="px-6 py-4 font-bold text-slate-900">${item.suggested_price}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
                        {strategy}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
