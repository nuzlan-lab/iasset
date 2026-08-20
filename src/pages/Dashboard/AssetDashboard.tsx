import React from 'react';
import { Box, Layers, MapPin, Shield, PieChart as PieIcon, Activity } from 'lucide-react';
import { api } from '../../services/api';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  Tooltip, PieChart, Pie, Cell, CartesianGrid 
} from 'recharts';

export const AssetDashboard: React.FC = () => {
  const assets = api.getAssets();
  const categories = api.getCategories();

  // Category Distribution
  const categoryCounts: { [key: string]: number } = {};
  assets.forEach(a => {
    categoryCounts[a.category] = (categoryCounts[a.category] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryCounts).map(cat => ({
    name: cat.split('(')[0].trim(),
    count: categoryCounts[cat]
  }));

  // Condition Distribution
  const conditionCounts = {
    GOOD: assets.filter(a => a.condition === 'GOOD').length,
    FAIR: assets.filter(a => a.condition === 'FAIR').length,
    POOR: assets.filter(a => a.condition === 'POOR').length,
    CRITICAL: assets.filter(a => a.condition === 'CRITICAL').length
  };

  const conditionPieData = [
    { name: 'GOOD (Baik)', value: conditionCounts.GOOD, color: '#10B981' },
    { name: 'FAIR (Cukup)', value: conditionCounts.FAIR, color: '#F59E0B' },
    { name: 'POOR (Kurang)', value: conditionCounts.POOR, color: '#F97316' },
    { name: 'CRITICAL (Kritis)', value: conditionCounts.CRITICAL, color: '#EF4444' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md">
        <span className="px-3 py-1 bg-sky-500/20 text-sky-300 border border-sky-400/30 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
          ASSET REGISTRY & HEALTH ANALYTICS
        </span>
        <h2 className="text-xl font-extrabold mt-2 tracking-wide">
          Sebaran Kategori & Tingkat Kesehatan Aset KNO
        </h2>
        <p className="text-xs text-slate-300 mt-1">
          Visualisasi seluruh aset operasional berdasarkan kategori, lokasi terminal, dan tingkat kondisi fisik.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Distribution Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm tracking-wide flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600" /> Jumlah Aset per Kategori Utama
          </h3>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} angle={-15} textAnchor="end" />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip formatter={(value: any) => [`${value} Aset`, 'Kuantitas']} />
                <Bar dataKey="count" fill="#0284C7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Condition Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" /> Profil Kondisi Fisik Aset
            </h3>
            <p className="text-xs text-slate-500">Kondisi berdasarkan inspeksi dan pemeliharaan</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={conditionPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {conditionPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
            {conditionPieData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  {item.name}
                </span>
                <span className="font-bold text-slate-900">{item.value} Unit</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
