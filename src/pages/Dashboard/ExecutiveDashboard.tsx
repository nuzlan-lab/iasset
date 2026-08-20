import React from 'react';
import { motion } from 'motion/react';
import { 
  Building2, DollarSign, Activity, CheckCircle, 
  AlertTriangle, Clock, TrendingUp, BarChart3, ShieldCheck, Zap,
  Layers, HeartPulse, Boxes
} from 'lucide-react';
import { api } from '../../services/api';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, PieChart, Pie, Cell, BarChart, Bar, CartesianGrid 
} from 'recharts';

export const ExecutiveDashboard: React.FC = () => {
  const kpi = api.getKpiSummary();
  const assets = api.getAssets();
  const wos = api.getWorkOrders();

  // Monthly Maintenance Cost Data
  const monthlyCostData = [
    { month: 'Jan', cost: 68000000, pm: 45, cm: 12 },
    { month: 'Feb', cost: 72000000, pm: 48, cm: 10 },
    { month: 'Mar', cost: 95000000, pm: 50, cm: 18 },
    { month: 'Apr', cost: 62000000, pm: 42, cm: 8 },
    { month: 'Mei', cost: 78000000, pm: 46, cm: 11 },
    { month: 'Jun', cost: 81000000, pm: 49, cm: 13 },
    { month: 'Jul', cost: 89000000, pm: 52, cm: 15 },
    { month: 'Agu', cost: 84500000, pm: 50, cm: 14 }
  ];

  // Asset Availability Breakdown
  const availabilityPieData = [
    { name: 'Active & Operational', value: kpi.activeAssets, color: '#10B981' },
    { name: 'Under Maintenance', value: kpi.underMaintenance, color: '#F59E0B' },
    { name: 'Damaged / Critical', value: kpi.damagedAssets, color: '#EF4444' },
    { name: 'Retired / Disposed', value: kpi.retiredAssets, color: '#64748B' }
  ];

  // Category Distribution (Asset Health)
  const categoryCounts: { [key: string]: number } = {};
  assets.forEach(a => {
    categoryCounts[a.category] = (categoryCounts[a.category] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryCounts).map(cat => ({
    name: cat.split('(')[0].trim(),
    count: categoryCounts[cat]
  }));

  // Condition Distribution (Asset Health)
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
      {/* Executive Header */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 bg-sky-500/20 text-sky-300 border border-sky-400/30 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
            MANAGEMENT DASHBOARD
          </span>
          <h2 className="text-xl font-extrabold mt-2 tracking-wide">
            Bandara Internasional Kualanamu (KNO) - Strategic Asset Analytics
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Monitoring Kinerja Aset Operasional, Kepatuhan SLA, Cost Efficiency, dan Indikator Health KPI Real-Time.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 font-semibold">Total Nilai Aset Terdaftar</p>
          <p className="text-2xl font-black text-emerald-400 tracking-tight">
            IDR {(kpi.totalAssetValue / 1000000000).toFixed(1)} Miliar
          </p>
        </div>
      </div>

      {/* KPI Key Metric Cards */}
      <motion.div 
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.08 }
          }
        }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        
        {/* Availability */}
        <motion.div 
          variants={{ hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }}
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: 'spring', stiffness: 350, damping: 22 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 hover:shadow-lg hover:border-emerald-200 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Asset Availability</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 group-hover:bg-emerald-100 transition-transform">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{kpi.assetAvailabilityPct}%</span>
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> +1.2% Target 92%
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${kpi.assetAvailabilityPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="bg-emerald-500 h-full"
            />
          </div>
        </motion.div>

        {/* SLA Achievement */}
        <motion.div 
          variants={{ hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }}
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: 'spring', stiffness: 350, damping: 22 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 hover:shadow-lg hover:border-sky-200 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">SLA Achievement</span>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-xl group-hover:scale-110 group-hover:bg-sky-100 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{kpi.slaAchievementPct}%</span>
            <span className="text-xs font-bold text-sky-600">On-Time Work Orders</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${kpi.slaAchievementPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
              className="bg-sky-500 h-full"
            />
          </div>
        </motion.div>

        {/* MTTR & MTBF */}
        <motion.div 
          variants={{ hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }}
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: 'spring', stiffness: 350, damping: 22 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 hover:shadow-lg hover:border-purple-200 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Reliability Metrics</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl group-hover:scale-110 group-hover:bg-purple-100 transition-transform">
              <Zap className="w-5 h-5" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-slate-400 font-semibold block text-[10px]">MTTR (Avg Repair)</span>
              <span className="font-extrabold text-slate-900 text-lg">{kpi.mttrHours} Jam</span>
            </div>
            <div>
              <span className="text-slate-400 font-semibold block text-[10px]">MTBF (Operational)</span>
              <span className="font-extrabold text-slate-900 text-lg">{kpi.mtbfHours} Jam</span>
            </div>
          </div>
        </motion.div>

        {/* Monthly Cost */}
        <motion.div 
          variants={{ hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } }}
          whileHover={{ y: -4, scale: 1.015 }}
          transition={{ type: 'spring', stiffness: 350, damping: 22 }}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 hover:shadow-lg hover:border-amber-200 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Biaya Maintenance Bulan Ini</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 group-hover:bg-amber-100 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">IDR {(kpi.maintenanceCostMonth / 1000000).toFixed(1)} Jt</span>
            <span className="text-[10px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded">Dalam Budget</span>
          </div>
          <p className="text-[11px] text-slate-500">
            SLA PM Compliance: <strong className="text-emerald-700">{kpi.pmCompliancePct}%</strong>
          </p>
        </motion.div>

      </motion.div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Biaya Maintenance */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">Tren Biaya Maintenance & Volume Work Order (2026)</h3>
              <p className="text-xs text-slate-500">Perbandingan Preventive vs Corrective Maintenance per Bulan</p>
            </div>
            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg">
              KNO Airport Operational
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyCostData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284C7" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0284C7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} tickFormatter={(val) => `${val / 1000000}M`} />
                <Tooltip formatter={(value: any) => [`IDR ${Number(value).toLocaleString()}`, 'Biaya Maintenance']} />
                <Area type="monotone" dataKey="cost" stroke="#0284C7" strokeWidth={3} fillOpacity={1} fill="url(#colorCost)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Asset Status Distribution Pie */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">Distribusi Status Aset KNO</h3>
            <p className="text-xs text-slate-500">Total {kpi.totalAssets} Aset Terdaftar Terpusat</p>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={availabilityPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {availabilityPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
            {availabilityPieData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  {item.name}
                </span>
                <span className="font-bold text-slate-900">{item.value} Aset</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Integrated Asset Health Analytics Row */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-sky-600" /> Analisis Kesehatan Aset & Distribusi Kategori (Asset Health)
            </h3>
            <p className="text-xs text-slate-500">Visualisasi profil kesehatan fisik dan sebaran kategori aset KNO terintegrasi</p>
          </div>
          <span className="px-2.5 py-1 bg-sky-50 text-sky-700 text-[11px] font-bold rounded-lg border border-sky-200/80">
            KNO Asset Health Registry
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Category Distribution Bar Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600" /> Jumlah Aset per Kategori Utama
            </h4>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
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
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" /> Profil Kondisi Fisik Aset
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">Berdasarkan inspeksi berkala & audit pemeliharaan</p>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conditionPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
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

      {/* Critical Asset Watchlist */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" /> Executive Watchlist: Aset Kritis Membutuhkan Perhatian
            </h3>
            <p className="text-xs text-slate-500">Daftar aset vital bandara dengan kondisi Poor/Critical atau status Damaged</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="p-3">Kode Aset</th>
                <th className="p-3">Nama Aset</th>
                <th className="p-3">Kategori</th>
                <th className="p-3">Lokasi Bandara</th>
                <th className="p-3">Status</th>
                <th className="p-3">Kondisi</th>
                <th className="p-3">Penanggung Jawab</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets
                .filter(a => a.condition === 'CRITICAL' || a.status === 'DAMAGED' || a.status === 'UNDER MAINTENANCE')
                .slice(0, 5)
                .map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-mono font-bold text-slate-900">{a.assetCode}</td>
                    <td className="p-3 font-bold text-slate-800">{a.name}</td>
                    <td className="p-3 text-slate-600">{a.category}</td>
                    <td className="p-3 text-slate-600">{a.locationDetails?.terminal || 'Terminal Bandara KNO'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded ${
                        a.status === 'DAMAGED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 text-[10px] font-extrabold bg-rose-50 text-rose-700 rounded border border-rose-200">
                        {a.condition}
                      </span>
                    </td>
                    <td className="p-3 text-slate-700">{a.responsiblePerson}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
