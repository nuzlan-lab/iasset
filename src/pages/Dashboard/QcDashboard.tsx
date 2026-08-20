import React from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, FileText, Search } from 'lucide-react';
import { api } from '../../services/api';
import { BadgeStatus } from '../../components/common/BadgeStatus';

export const QcDashboard: React.FC = () => {
  const inspections = api.getInspections();

  const passedCount = inspections.filter(i => i.overallResult === 'PASS' || i.overallResult === 'PASS WITH NOTE').length;
  const failedCount = inspections.filter(i => i.overallResult === 'FAIL').length;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md">
        <span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
          QUALITY CONTROL & COMPLIANCE INSPECTION
        </span>
        <h2 className="text-xl font-extrabold mt-2 tracking-wide">
          Dashboard Quality Control & Temuan Audit Kualanamu
        </h2>
        <p className="text-xs text-slate-300 mt-1">
          Hasil inspeksi berkala, penilaian risiko temuan, serta verifikasi tindakan korektif aset bandara.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Inspeksi Terlaksana</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{inspections.length}</h3>
          </div>
          <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hasil PASS / Layak Operasi</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">{passedCount}</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hasil FAIL / Temuan Kritis</p>
            <h3 className="text-2xl font-black text-rose-600 mt-1">{failedCount}</h3>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Inspection Results Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">
          Laporan Hasil Inspeksi Terakhir
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="p-3">No. Inspeksi</th>
                <th className="p-3">Nama Aset</th>
                <th className="p-3">Inspector</th>
                <th className="p-3">Tanggal</th>
                <th className="p-3">Level Risiko</th>
                <th className="p-3">Hasil QC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inspections.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono font-bold text-slate-900">{i.inspectionNumber}</td>
                  <td className="p-3 font-bold text-slate-800">{i.assetName}</td>
                  <td className="p-3 text-slate-700">{i.inspectorName}</td>
                  <td className="p-3 text-slate-500">{i.date}</td>
                  <td className="p-3"><BadgeStatus status={i.riskLevel} size="sm" /></td>
                  <td className="p-3"><BadgeStatus status={i.overallResult} size="sm" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
