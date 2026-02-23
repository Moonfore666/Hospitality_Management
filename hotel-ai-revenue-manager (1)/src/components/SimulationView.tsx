import { useState } from 'react';
import { motion } from 'motion/react';
import { Sliders, Play, RefreshCw, TrendingUp, TrendingDown, Users } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function SimulationView() {
  const [priceAdjustment, setPriceAdjustment] = useState(0);
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<any>(null);

  const runSimulation = async () => {
    setSimulating(true);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock simulation logic
    // In a real app, this would call the Python backend with the adjustment parameter
    const baseRevenue = 45000;
    const baseOccupancy = 0.75;
    
    // Elasticity assumption: 1% price increase = 0.5% occupancy drop
    const elasticity = 0.5;
    const occupancyChange = -(priceAdjustment * elasticity);
    const newOccupancy = Math.max(0, Math.min(1, baseOccupancy * (1 + occupancyChange / 100)));
    
    const newRevenue = baseRevenue * (1 + priceAdjustment / 100) * (1 + occupancyChange / 100);
    const revenueChange = parseFloat((((newRevenue - baseRevenue) / baseRevenue) * 100).toFixed(1));

    // Call AI Endpoint
    let explanation = "";
    try {
      const res = await fetch('/api/ai/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceAdjustment,
          occupancyChange: (occupancyChange * 100).toFixed(1),
          revenueChange
        })
      });
      const data = await res.json();
      explanation = data.explanation;
    } catch (e) {
      explanation = generateExplanation(priceAdjustment, newOccupancy, revenueChange);
    }

    setResult({
      revenueChange,
      newOccupancy,
      explanation
    });
    setSimulating(false);
  };

  const generateExplanation = (adj: number, occ: number, rev: number) => {
    if (adj > 0) {
      return `Increasing prices by ${adj}% targets price-insensitive business travelers but risks alienating leisure guests. Our generative agents simulate that while booking volume drops to ${(occ * 100).toFixed(1)}%, the higher ADR compensates, resulting in a net revenue change of ${rev > 0 ? '+' : ''}${rev.toFixed(1)}%.`;
    } else if (adj < 0) {
      return `Decreasing prices by ${Math.abs(adj)}% is simulated to trigger a demand surge from budget-conscious travelers. Occupancy is projected to rise to ${(occ * 100).toFixed(1)}%, capturing market share from competitors.`;
    }
    return "No price adjustment selected. Baseline performance maintained.";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Controls */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
        <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
          <Sliders className="w-5 h-5 text-indigo-500" />
          Simulation Parameters
        </h3>

        <div className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Global Price Adjustment
            </label>
            <div className="flex items-center gap-4">
              <span className="text-sm font-mono w-12 text-right">{priceAdjustment > 0 ? '+' : ''}{priceAdjustment}%</span>
              <input 
                type="range" 
                min="-50" 
                max="50" 
                step="5"
                value={priceAdjustment}
                onChange={(e) => setPriceAdjustment(parseInt(e.target.value))}
                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-2">
              <span>-50%</span>
              <span>0%</span>
              <span>+50%</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Target Segment
            </label>
            <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none">
              <option>All Segments (Mixed)</option>
              <option>Business Travelers (Inelastic)</option>
              <option>Leisure / Families (Elastic)</option>
            </select>
          </div>

          <button
            onClick={runSimulation}
            disabled={simulating}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {simulating ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Play className="w-5 h-5" />
            )}
            {simulating ? 'Simulating Agents...' : 'Run Simulation'}
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="lg:col-span-2 space-y-6">
        {result ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-sm text-slate-500 mb-1">Projected Revenue Impact</div>
                <div className={cn("text-3xl font-bold flex items-center gap-2", result.revenueChange >= 0 ? "text-emerald-600" : "text-rose-600")}>
                  {result.revenueChange >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                  {result.revenueChange > 0 ? '+' : ''}{result.revenueChange.toFixed(1)}%
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="text-sm text-slate-500 mb-1">Projected Occupancy</div>
                <div className="text-3xl font-bold text-blue-600 flex items-center gap-2">
                  <Users className="w-6 h-6" />
                  {(result.newOccupancy * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Generative Explanation */}
            <div className="bg-slate-900 text-slate-200 p-6 rounded-xl shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <BrainCircuit className="w-32 h-32" />
              </div>
              <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-3">
                Generative Behavioural Analysis
              </h4>
              <p className="text-lg leading-relaxed font-light">
                {result.explanation}
              </p>
            </div>

            {/* Chart Placeholder */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-[300px] flex items-center justify-center text-slate-400 border-dashed">
              <span className="text-sm">Detailed demand curve visualization would appear here</span>
            </div>
          </motion.div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-xl border-2 border-dashed border-slate-200 min-h-[400px]">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Play className="w-8 h-8 text-slate-300 ml-1" />
            </div>
            <p className="font-medium">Ready to Simulate</p>
            <p className="text-sm mt-1">Adjust parameters and click "Run Simulation" to start.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

function BrainCircuit(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
      <path d="M9 13a4.5 4.5 0 0 0 3-4" />
      <path d="M6.003 5.125A3 3 0 0 1 19.528 17.436 4 4 0 0 0 17.5 18a4 4 0 1 0-5.5 0" />
      <path d="M12 18a4 4 0 0 0-4 4h8a4 4 0 0 0-4-4Z" />
    </svg>
  )
}
