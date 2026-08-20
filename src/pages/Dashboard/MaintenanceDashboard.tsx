import React from 'react';
import { Wrench, Clock, CheckCircle2, AlertTriangle, Calendar, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { BadgeStatus } from '../../components/common/BadgeStatus';

export const MaintenanceDashboard: React.FC = () => {
  const wos = api.getWorkOrders();
  const kpi = api.getKpiSummary();

  const openWos = wos.filter(w => w.status !== 'CLOSED' && w.status !== 'VERIFIED');
  const completedWos = wos.filter(w => w.status === 'VERIFIED' || w.status === 'CLOSED');

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md">
        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
          MAINTENANCE PERFORMANCE & SLA CONTROL
        </span>
        <h2 className="text-xl font-extrabold mt-2 tracking-wide">
          Dashboard Pemeliharaan & Monitoring SLA Work Order
        </h2>
        <p className="text-xs text-slate-300 mt-1">
          Pelacakan kepatuhan waktu pengerjaan maintenance, alokasi beban teknisi, dan estimasi biaya perbaikan.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">SLA On-Time Ratio</p>
          <h3 className="text-3xl font-black text-emerald-600 mt-1">{kpi.slaAchievementPct}%</h3>
          <p className="text-xs text-slate-500 mt-1">Sesuai Target Response Time SLA Bandara</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Work Order Selesai Bulan Ini</p>
          <h3 className="text-3xl font-black text-sky-600 mt-1">{completedWos.length}</h3>
          <p className="text-xs text-slate-500 mt-1">Verified & Termasuk QC Signoff</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Biaya Labor & Part</p>
          <h3 className="text-3xl font-black text-slate-900 mt-1">IDR {(kpi.maintenanceCostMonth / 1000000).toFixed(1)} Jt</h3>
          <p className="text-xs text-slate-500 mt-1">Mencakup Spare Part & On-Call Maintenance</p>
        </div>
      </div>

      {/* Work Order List Preview */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-900 text-sm tracking-wide flex items-center gap-2">
          <Wrench className="w-4 h-4 text-sky-600" /> Daftar Pekerjaan Active Work Order
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="p-3">No. WO</th>
                <th className="p-3">Nama Aset</th>
                <th className="p-3">Prioritas</th>
                <th className="p-3">Teknisi</th>
                <th className="p-3">SLA Indicator</th>
                <th className="p-3">Status Pekerjaan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {wos.slice(0, 6).map((w) => (
                <tr key={w.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono font-bold text-slate-900">{w.workOrderNumber}</td>
                  <td className="p-3 font-bold text-slate-800">{w.assetName}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded ${
                      w.priority === 'EMERGENCY' ? 'bg-rose-100 text-rose-800' : 'bg-sky-100 text-sky-800'
                    }`}>
                      {w.priority}
                    </span>
                  </td>
                  <td className="p-3 text-slate-700">{w.technicianName || 'Belum ditugaskan'}</td>
                  <td className="p-3"><BadgeStatus status={w.slaStatus} size="sm" /></td>
                  <td className="p-3"><BadgeStatus status={w.status} size="sm" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
