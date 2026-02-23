import { useEffect, useState } from 'react';
import { ArrowRight, Check, AlertCircle, Sparkles } from 'lucide-react';

interface PricingScheduleItem {
  date: string;
  forecasted_demand: number;
  suggested_price: number;
}

interface AnalysisData {
  pricing_schedule: PricingScheduleItem[];
}

export default function PricingView() {
  const [recommendations, setRecommendations] = useState<PricingScheduleItem[]>([]);
  const [selectedRec, setSelectedRec] = useState<PricingScheduleItem | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");

  useEffect(() => {
    fetch('/model_results.json')
      .then(res => res.json())
      .then((data: AnalysisData) => {
        setRecommendations(data.pricing_schedule);
      });
  }, []);

  const handleAnalyze = (rec: PricingScheduleItem) => {
    setSelectedRec(rec);
    // Static analysis since we removed the generative AI part
    const occupancy = rec.forecasted_demand; // Assuming 100 rooms capacity
    let analysis = `**Analysis for ${rec.date}**\n\n`;
    analysis += `The XGBoost model forecasts demand of **${occupancy} rooms** (Occupancy: ${occupancy}%).\n\n`;
    
    if (occupancy > 90) {
      analysis += `**Strategy: Yield Maximization**\nHigh demand detected. Price set to **$${rec.suggested_price}** (Premium) to maximize RevPAR. We expect to capture price-insensitive guests while filtering out low-value bookings.`;
    } else if (occupancy < 50) {
      analysis += `**Strategy: Demand Stimulation**\nLow demand detected. Price lowered to **$${rec.suggested_price}** to attract budget-conscious travelers and boost occupancy volume.`;
    } else {
      analysis += `**Strategy: Balanced Growth**\nModerate demand. Price maintained at **$${rec.suggested_price}** to balance occupancy and ADR.`;
    }
    
    setAiAnalysis(analysis);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* List of Recommendations */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-800">Dynamic Pricing Recommendations</h2>
          <span className="text-xs font-medium px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full">
            Model: XGBoost (Best Performer)
          </span>
        </div>
        <div className="overflow-y-auto flex-1 p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium sticky top-0">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Forecast Occ.</th>
                <th className="px-6 py-3">Suggested Price</th>
                <th className="px-6 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recommendations.map((rec, idx) => {
                const occupancyPct = rec.forecasted_demand; // Assuming 100 rooms
                return (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {rec.date}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 rounded-full" 
                            style={{ width: `${occupancyPct}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500">{occupancyPct}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-600">
                      ${rec.suggested_price}
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleAnalyze(rec)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" /> View Logic
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Panel */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 flex flex-col">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
          Pricing Logic
        </h3>
        
        {selectedRec ? (
          <div className="flex-1 flex flex-col">
            <div className="mb-6">
              <div className="text-2xl font-bold text-slate-900 mb-1">
                {selectedRec.date}
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex flex-col">
                  <span className="text-emerald-600 font-medium">Suggested</span>
                  <span className="font-mono text-2xl font-bold text-emerald-600">${selectedRec.suggested_price}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200 flex-1 overflow-y-auto">
              <div className="prose prose-sm prose-slate">
                {aiAnalysis.split('\n').map((line, i) => (
                  <p key={i} className={line.startsWith('**') ? "font-bold mt-4 mb-2" : "mb-2"}>
                    {line.replace(/\*\*/g, '')}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                <Check className="w-4 h-4" /> Approve
              </button>
              <button className="flex-1 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                <AlertCircle className="w-4 h-4" /> Override
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-sm text-center px-8">
            Select a date to view the pricing logic derived from the ML model.
          </div>
        )}
      </div>
    </div>
  );
}
