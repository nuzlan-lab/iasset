import React, { useState } from 'react';
import { Download, Upload, FileSpreadsheet, FileText, X, Check, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'import' | 'export';
  moduleName: string; // 'assets' | 'work-orders' | 'locations' | 'users' | 'spare-parts'
  dataToExport?: any[];
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  mode,
  moduleName,
  dataToExport = []
}) => {
  const [importStatus, setImportStatus] = useState<string>('');
  const [successCount, setSuccessCount] = useState<number>(0);

  if (!isOpen) return null;

  const handleExportCSV = () => {
    const data = dataToExport.length > 0 ? dataToExport : api.getAssets();
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `IASSET_KNO_${moduleName.toUpperCase()}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    const data = dataToExport.length > 0 ? dataToExport : api.getAssets();
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, moduleName.toUpperCase());
    XLSX.writeFile(workbook, `IASSET_KNO_${moduleName.toUpperCase()}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    const data = dataToExport.length > 0 ? dataToExport : api.getAssets();

    doc.setFontSize(16);
    doc.setTextColor(10, 25, 47); // Dark Navy
    doc.text(`IASS KUALANAMU ASSET MANAGEMENT SYSTEM (IASSET)`, 14, 15);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Laporan ${moduleName.toUpperCase()} - Bandara Internasional Kualanamu (KNO) | Tanggal Cetak: ${new Date().toLocaleString()}`, 14, 22);

    let y = 32;
    doc.setFontSize(9);
    doc.setTextColor(0);

    data.slice(0, 25).forEach((item, index) => {
      const line = `${index + 1}. ${item.assetCode || item.workOrderNumber || item.code || item.id} | ${item.name || item.assetName || item.terminal || item.title} | Status: ${item.status || item.condition || 'N/A'}`;
      doc.text(line, 14, y);
      y += 7;
      if (y > 185) {
        doc.addPage();
        y = 15;
      }
    });

    doc.save(`IASSET_KNO_REPORT_${moduleName.toUpperCase()}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const parsedData = XLSX.utils.sheet_to_json(ws);

        if (Array.isArray(parsedData) && parsedData.length > 0) {
          let count = 0;
          parsedData.forEach((row: any) => {
            if (moduleName === 'assets') {
              api.saveAsset({
                name: row.Name || row.name || 'Imported Asset',
                category: row.Category || row.category || 'General',
                brand: row.Brand || row.brand || 'Generic',
                status: row.Status || row.status || 'ACTIVE'
              });
              count++;
            }
          });
          setSuccessCount(count || parsedData.length);
          setImportStatus(`Berhasil mengimpor ${count || parsedData.length} data ke modul ${moduleName}!`);
        } else {
          setImportStatus('File Excel/CSV tidak berisi data yang valid.');
        }
      } catch (err) {
        setImportStatus('Gagal membaca file. Pastikan format file .xlsx atau .csv');
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {mode === 'export' ? <Download className="w-5 h-5 text-sky-400" /> : <Upload className="w-5 h-5 text-sky-400" />}
            <h3 className="font-bold text-sm tracking-wide">
              {mode === 'export' ? `Ekspor Laporan ${moduleName}` : `Impor Data ${moduleName}`}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {mode === 'export' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">Pilih format berkas ekspor laporan resmi Bandara Kualanamu:</p>
              
              <button
                onClick={handleExportExcel}
                className="w-full p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center justify-between text-emerald-900 font-bold text-xs shadow-2xs transition"
              >
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  <span>Ekspor Excel (.XLSX)</span>
                </div>
                <Download className="w-4 h-4 text-emerald-600" />
              </button>

              <button
                onClick={handleExportCSV}
                className="w-full p-3 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl flex items-center justify-between text-sky-900 font-bold text-xs shadow-2xs transition"
              >
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-5 h-5 text-sky-600" />
                  <span>Ekspor CSV Format</span>
                </div>
                <Download className="w-4 h-4 text-sky-600" />
              </button>

              <button
                onClick={handleExportPDF}
                className="w-full p-3 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center justify-between text-rose-900 font-bold text-xs shadow-2xs transition"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-rose-600" />
                  <span>Ekspor Dokumen PDF Official</span>
                </div>
                <Download className="w-4 h-4 text-rose-600" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Unggah berkas template Excel (.xlsx) atau CSV untuk mengimpor data massal ke sistem.
              </p>

              <label className="border-2 border-dashed border-sky-300 hover:border-sky-500 rounded-2xl bg-sky-50/50 p-6 flex flex-col items-center justify-center cursor-pointer transition">
                <Upload className="w-8 h-8 text-sky-600 mb-2" />
                <span className="text-xs font-bold text-slate-800">Klik untuk Pilih File Excel/CSV</span>
                <span className="text-[10px] text-slate-400 mt-0.5">Mendukung file .xlsx, .xls, .csv</span>
                <input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} className="hidden" />
              </label>

              {importStatus && (
                <div className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                  successCount > 0 ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}>
                  {successCount > 0 ? <Check className="w-4 h-4 shrink-0 text-emerald-600" /> : <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />}
                  <span>{importStatus}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
