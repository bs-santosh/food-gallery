import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';

const periods = [
  { key: 'week', label: '7 Days' },
  { key: 'month', label: '30 Days' },
  { key: 'year', label: '1 Year' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3" style={{ background: '#121212', border: '1px solid rgba(255,255,255,0.1)' }}>
      <p className="text-xs text-zinc-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-data text-sm" style={{ color: p.color }}>
          {p.name}: {p.value}{p.name === 'Calories' ? ' kcal' : 'g'}
        </p>
      ))}
    </div>
  );
};

export default function Trends() {
  const [period, setPeriod] = useState('week');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getTrends(period)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period]);

  const chartData = data?.data || [];
  const avgCal = chartData.length ? Math.round(chartData.reduce((s, d) => s + d.calories, 0) / chartData.filter(d => d.calories > 0).length) || 0 : 0;
  const avgProt = chartData.length ? Math.round(chartData.reduce((s, d) => s + d.protein, 0) / chartData.filter(d => d.protein > 0).length) || 0 : 0;
  const displayData = period === 'year' ? chartData.filter((_, i) => i % 7 === 0) : chartData;

  if (loading) return (
    <div className="page-padding pt-12">
      <div className="skeleton h-8 w-40 mb-6" /><div className="skeleton h-64 w-full rounded-2xl mb-4" />
    </div>
  );

  return (
    <div className="page-padding pt-12" data-testid="trends-page">
      <h1 className="text-2xl font-bold font-heading text-white mb-2">Nutrition Trends</h1>
      <p className="text-zinc-500 text-sm mb-6">Track your progress over time</p>

      {/* Period Selector */}
      <div className="flex gap-2 mb-6" data-testid="period-selector">
        {periods.map((p) => (
          <button key={p.key} data-testid={`period-${p.key}`}
            onClick={() => setPeriod(p.key)}
            className="px-4 py-2 rounded-full text-sm font-medium transition-all"
            style={{
              background: period === p.key ? 'rgba(249,115,22,0.15)' : '#18181b',
              color: period === p.key ? '#f97316' : '#71717a',
              border: `1px solid ${period === p.key ? 'rgba(249,115,22,0.3)' : '#27272a'}`,
            }}>{p.label}</button>
        ))}
      </div>

      {/* Averages */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="glass-card p-4 text-center">
          <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Avg Calories</p>
          <p className="font-data text-2xl font-bold text-zest">{avgCal}</p>
          <p className="text-zinc-600 text-xs">kcal / day</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Avg Protein</p>
          <p className="font-data text-2xl font-bold text-blue-400">{avgProt}</p>
          <p className="text-zinc-600 text-xs">g / day</p>
        </div>
      </div>

      {/* Calorie Chart */}
      <div className="glass-card p-4 mb-5" data-testid="calorie-chart">
        <h3 className="font-heading font-semibold text-white text-sm mb-4">Calorie Intake</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={displayData}>
            <defs>
              <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} width={40} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="calories" name="Calories" stroke="#f97316" fill="url(#calGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
        {data?.calorie_goal && (
          <p className="text-xs text-zinc-500 mt-2 text-center">Daily goal: <span className="text-zest font-data">{data.calorie_goal} kcal</span></p>
        )}
      </div>

      {/* Macros Chart */}
      <div className="glass-card p-4" data-testid="macros-chart">
        <h3 className="font-heading font-semibold text-white text-sm mb-4">Macronutrients</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={displayData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="protein" name="Protein" fill="#60a5fa" radius={[4, 4, 0, 0]} />
            <Bar dataKey="carbs" name="Carbs" fill="#fbbf24" radius={[4, 4, 0, 0]} />
            <Bar dataKey="fat" name="Fat" fill="#f87171" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
