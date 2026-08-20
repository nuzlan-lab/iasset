import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { MaintenanceSchedule } from '../../types';

export const MaintenanceScheduleList: React.FC = () => {
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>(() => api.getSchedules());

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-sky-600" />
            <h2 className="text-lg font-black text-slate-900">Jadwal Pemeliharaan Preventif (PM Calendar)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Penjadwalan otomatis harian, mingguan, bulanan, dan tahunan untuk pencegahan kerusakan aset.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="p-3.5">Nama Aset & Kode</th>
                <th className="p-3.5">Frekuensi Schedule</th>
                <th className="p-3.5">Terakhir Dikerjakan</th>
                <th className="p-3.5">Jatuh Tempo Berikutnya</th>
                <th className="p-3.5">Penanggung Jawab</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {schedules.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition">
                  <td className="p-3.5">
                    <span className="font-bold text-slate-900 block">{s.assetName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{s.assetCode}</span>
                  </td>
                  <td className="p-3.5 text-slate-700 font-semibold">{s.frequency}</td>
                  <td className="p-3.5 text-slate-600">{s.lastDoneDate}</td>
                  <td className="p-3.5 font-bold text-sky-700">{s.nextDueDate}</td>
                  <td className="p-3.5 text-slate-700">{s.assignedTechnician}</td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-md">
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
