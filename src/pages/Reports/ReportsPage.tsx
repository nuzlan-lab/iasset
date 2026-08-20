import React, { useState } from 'react';
import { FileText, Download, Printer, Filter, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { ImportExportModal } from '../../components/common/ImportExportModal';

export const ReportsPage: React.FC = () => {
  const assets = api.getAssets();
  const workOrders = api.getWorkOrders();
  const [exportModal, setExportModal] = useState<'assets' | 'workOrders' | 'inspections' | null>(null);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-sky-600" />
          <h2 className="text-lg font-black text-slate-900">Laporan Operasional & Audit Ready</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Pusat ekspor laporan kinerja aset, historis pemeliharaan, kepatuhan SLA, dan audit trail resmi Bandara KNO.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Asset Registry Report Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">1. Laporan Registry & Nilai Aset Terbuku</h3>
            <p className="text-xs text-slate-500 mt-1">
              Data lengkap seluruh aset operasional bandara, lokasi, kondisi, dan nilai penyusutan depresiasi.
            </p>
          </div>
          <button
            onClick={() => setExportModal('assets')}
            className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition"
          >
            <Download className="w-4 h-4" /> Cetak / Ekspor PDF / Excel
          </button>
        </div>

        {/* Work Order SLA Report Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">2. Laporan Work Order & Pencapaian SLA</h3>
            <p className="text-xs text-slate-500 mt-1">
              Rekapitulasi tiket perbaikan, response time teknisi, biaya sparepart, dan status SLA maintenance.
            </p>
          </div>
          <button
            onClick={() => setExportModal('workOrders')}
            className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition"
          >
            <Download className="w-4 h-4" /> Cetak / Ekspor PDF / Excel
          </button>
        </div>

        {/* QC Inspection Audit Report Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">3. Laporan Hasil QC & Audit Keselamatan</h3>
            <p className="text-xs text-slate-500 mt-1">
              Catatan temuan inspeksi kelaikan operasi, skor penilaian risiko, dan tindakan korektif.
            </p>
          </div>
          <button
            onClick={() => setExportModal('inspections')}
            className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition"
          >
            <Download className="w-4 h-4" /> Cetak / Ekspor PDF / Excel
          </button>
        </div>

      </div>

      {exportModal && (
        <ImportExportModal
          isOpen={true}
          onClose={() => setExportModal(null)}
          mode="export"
          moduleName={exportModal}
          dataToExport={exportModal === 'assets' ? assets : workOrders}
        />
      )}
    </div>
  );
};
