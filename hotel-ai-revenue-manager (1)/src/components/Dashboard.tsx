import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { TrendingUp, DollarSign, Users, Activity } from 'lucide-react';
import { motion } from 'motion/react';

interface DailyStat {
  date: string;
  occupancy_rate: number;
  revenue: number;
  current_price: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DailyStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-center">Loading dashboard data...</div>;

  // Calculate summary metrics (using last 30 days / past data)
  const today = new Date().toISOString().split('T')[0];
  const pastData = data.filter(d => d.date < today);
  const avgOccupancy = pastData.reduce((acc, curr) => acc + curr.occupancy_rate, 0) / pastData.length;
  const totalRevenue = pastData.reduce((acc, curr) => acc + curr.revenue, 0);
  const avgAdr = totalRevenue / pastData.reduce((acc, curr) => acc + (curr.revenue / curr.current_price), 0); // Approx

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Revenue (30d)" 
          value={`$${totalRevenue.toLocaleString()}`} 
          icon={<DollarSign className="w-4 h-4 text-emerald-500" />} 
          trend="+12.5%" 
        />
        <MetricCard 
          title="Avg. Occupancy" 
          value={`${(avgOccupancy * 100).toFixed(1)}%`} 
          icon={<Users className="w-4 h-4 text-blue-500" />} 
          trend="+2.1%" 
        />
        <MetricCard 
          title="ADR (Avg Daily Rate)" 
          value={`$${avgAdr.toFixed(0)}`} 
          icon={<TrendingUp className="w-4 h-4 text-purple-500" />} 
          trend="+5.4%" 
        />
        <MetricCard 
          title="RevPAR" 
          value={`$${(avgAdr * avgOccupancy).toFixed(0)}`} 
          icon={<Activity className="w-4 h-4 text-orange-500" />} 
          trend="+8.2%" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-100"
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Revenue & Occupancy Trend</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                  stroke="#94a3b8"
                  fontSize={12}
                />
                <YAxis yAxisId="left" stroke="#94a3b8" fontSize={12} />
                <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={12} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                  name="Revenue ($)"
                />
                <Area 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="occupancy_rate" 
                  stroke="#3b82f6" 
                  fill="transparent" 
                  strokeDasharray="5 5"
                  name="Occupancy"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-100"
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Price vs Demand Correlation</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.slice(-14)}> {/* Show last 14 days */}
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                  stroke="#94a3b8"
                  fontSize={12}
                />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Legend />
                <Bar dataKey="current_price" name="ADR ($)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="occupancy_rate" name="Occupancy Rate" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
      <div className="flex justify-between items-start mb-2">
        <span className="text-sm font-medium text-slate-500">{title}</span>
        <div className="p-2 bg-slate-50 rounded-lg">{icon}</div>
      </div>
      <div>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <div className="text-xs font-medium text-emerald-600 mt-1">{trend} vs last month</div>
      </div>
    </div>
  );
}
