import React from 'react';
import { 
  Wrench, AlertCircle, CheckCircle2, Clock, Plus, 
  QrCode, ArrowRight, ShieldAlert, ArrowLeftRight 
} from 'lucide-react';
import { api } from '../../services/api';
import { BadgeStatus } from '../../components/common/BadgeStatus';

interface OperationalDashboardProps {
  onNavigate: (path: string) => void;
}

export const OperationalDashboard: React.FC<OperationalDashboardProps> = ({ onNavigate }) => {
  const kpi = api.getKpiSummary();
  const workOrders = api.getWorkOrders();
  const assets = api.getAssets();

  const openWos = workOrders.filter(w => w.status !== 'CLOSED' && w.status !== 'VERIFIED');
  const criticalAssets = assets.filter(a => a.status === 'DAMAGED' || a.condition === 'CRITICAL');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
            OPERATIONAL CONTROL CENTER (AOCC & FIELD STAFF)
          </span>
          <h2 className="text-xl font-extrabold mt-2 tracking-wide">Dashboard Operasional Lapangan KNO</h2>
          <p className="text-xs text-slate-300 mt-1">
            Pantau status aset harian, ajukan tiket kerusakan, dan kelola pekerjaan maintenance secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('/work-orders?action=new')}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Laporkan Kerusakan Aset
          </button>
          <button
            onClick={() => onNavigate('/assets/transfers')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 border border-slate-700 transition"
          >
            <ArrowLeftRight className="w-4 h-4" /> Mutasi / Transfer
          </button>
        </div>
      </div>

      {/* Operational Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Aset Aktif Operasional</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{kpi.activeAssets}</h3>
            <p className="text-[11px] text-emerald-600 font-bold mt-1">Dari Total {kpi.totalAssets} Aset</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tiket Work Order Terbuka</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{openWos.length}</h3>
            <p className="text-[11px] text-sky-600 font-bold mt-1">Dalam Pengerjaan Teknisi</p>
          </div>
          <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
            <Wrench className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Maintenance Overdue</p>
            <h3 className="text-2xl font-black font-mono text-rose-600 mt-1">{kpi.overdueMaintenanceCount}</h3>
            <p className="text-[11px] text-rose-600 font-bold mt-1">SLA Melewati Batas Waktu</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Aset Rusak / Damaged</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">{kpi.damagedAssets}</h3>
            <p className="text-[11px] text-amber-600 font-bold mt-1">Perlu Perbaikan Segera</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Open Work Orders Active List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-600" /> Work Order Aktif Lapangan
            </h3>
            <button
              onClick={() => onNavigate('/work-orders')}
              className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {openWos.slice(0, 4).map((wo) => (
              <div key={wo.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                      {wo.workOrderNumber}
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs mt-1">{wo.assetName}</h4>
                    <p className="text-[11px] text-slate-500">{wo.location}</p>
                  </div>
                  <BadgeStatus status={wo.status} size="sm" />
                </div>

                <p className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">
                  {wo.problemDescription}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>Teknisi: <strong className="text-slate-800">{wo.technicianName || 'Belum ditunjuk'}</strong></span>
                  <BadgeStatus status={wo.slaStatus} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Asset Inspection Alerts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" /> Aset Rusak / Perlu Perhatian
            </h3>
            <button
              onClick={() => onNavigate('/assets')}
              className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1"
            >
              Registry Aset <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {criticalAssets.slice(0, 4).map((a) => (
              <div key={a.id} className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold bg-rose-100 text-rose-900 px-2 py-0.5 rounded">
                      {a.assetCode}
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs mt-1">{a.name}</h4>
                    <p className="text-[11px] text-slate-600">{a.category} • {a.locationDetails?.terminal || 'Terminal Bandara KNO'}</p>
                  </div>
                  <BadgeStatus status={a.status} size="sm" />
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2 rounded-lg border border-rose-100">
                  <div>
                    <span className="text-slate-400">Kondisi:</span>
                    <p className="font-bold text-rose-700">{a.condition}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Penanggung Jawab:</span>
                    <p className="font-bold text-slate-800">{a.responsiblePerson}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
