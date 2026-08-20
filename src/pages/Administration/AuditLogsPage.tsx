import React, { useState } from 'react';
import { History, ShieldAlert, Search, Filter, UserCheck, Layers, FileText, CheckCircle2, AlertTriangle, ShieldCheck, Clock, Download } from 'lucide-react';
import { api } from '../../services/api';
import { AuditLog } from '../../types';
import { formatToWIB } from '../../utils/dateUtils';
import { useAuth } from '../../context/AuthContext';
import jsPDF from 'jspdf';

export const AuditLogsPage: React.FC = () => {
  const { currentUser, activeRole } = useAuth();
  const isSuperAdmin = activeRole === 'SUPER ADMIN' || currentUser?.role === 'SUPER ADMIN';

  const [logs] = useState<AuditLog[]>(() => api.getAuditLogs());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('ALL');

  const term = (searchTerm || '').toLowerCase();

  const getLogUser = (l: AuditLog) => l.user || l.userName || 'System User';
  const getLogModule = (l: AuditLog) => l.module || l.targetModule || 'Umum';
  const getLogDetails = (l: AuditLog) => l.recordTitle || l.details || '-';

  const filtered = logs.filter(l => {
    const userStr = getLogUser(l).toLowerCase();
    const roleStr = (l.userRole || '').toLowerCase();
    const actionStr = (l.action || '').toLowerCase();
    const moduleStr = getLogModule(l).toLowerCase();
    const detailsStr = getLogDetails(l).toLowerCase();
    const oldVal = (l.oldValue || '').toLowerCase();
    const newVal = (l.newValue || '').toLowerCase();

    const matchesSearch = 
      userStr.includes(term) ||
      roleStr.includes(term) ||
      actionStr.includes(term) ||
      moduleStr.includes(term) ||
      detailsStr.includes(term) ||
      oldVal.includes(term) ||
      newVal.includes(term);

    const matchesModule = selectedModule === 'ALL' || getLogModule(l) === selectedModule;

    return matchesSearch && matchesModule;
  });

  const handleDownloadPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm

    // --- 1. Top Header Box (Navy Theme) ---
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(12, 10, pageWidth - 24, 22, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text('PT ANGKASA PURA AVIASI - BANDARA INTERNASIONAL KUALANAMU (KNO)', 16, 18);

    doc.setFontSize(9.5);
    doc.setTextColor(56, 189, 248); // sky-400
    doc.text('IASSET AUDIT TRAIL SYSTEM & OPERATIONAL SECURITY LOG REPORT', 16, 26);

    // --- 2. Filter & Metadata Summary Box ---
    doc.setFillColor(241, 245, 249); // slate-100
    doc.rect(12, 35, pageWidth - 24, 22, 'F');
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.rect(12, 35, pageWidth - 24, 22, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59); // slate-800

    const printTime = formatToWIB(new Date().toISOString());
    const printerName = currentUser?.name ? `${currentUser.name} (${activeRole})` : `Super Administrator`;
    const filterTermText = searchTerm.trim() ? `"${searchTerm.trim()}"` : 'Semua Keyword (Tanpa Filter)';
    const filterModText = selectedModule === 'ALL' ? 'Semua Modul Target' : selectedModule;

    // Left Column Meta
    doc.text(`Waktu Cetak Report : ${printTime}`, 16, 41);
    doc.text(`Dicetak Oleh        : ${printerName}`, 16, 46);
    doc.text(`Kepatuhan Audit     : ISO/IEC 27001 & Standard Operasional KNO (Immutable Log)`, 16, 51);

    // Right Column Meta
    doc.text(`Filter Keyword  : ${filterTermText}`, 155, 41);
    doc.text(`Filter Modul    : ${filterModText}`, 155, 46);
    doc.text(`Records Hasil   : ${filtered.length} Aktivitas Ditemukan (Total Sistem: ${logs.length})`, 155, 51);

    // --- 3. Table Header Function ---
    let currentY = 61;

    const renderTableHeader = (yPos: number) => {
      doc.setFillColor(30, 41, 59); // slate-800
      doc.rect(12, yPos, pageWidth - 24, 8, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);

      doc.text('No', 14, yPos + 5.5);
      doc.text('Waktu Log (WIB)', 24, yPos + 5.5);
      doc.text('User & Role', 62, yPos + 5.5);
      doc.text('Modul Target', 108, yPos + 5.5);
      doc.text('Jenis Aksi', 143, yPos + 5.5);
      doc.text('Detail Aktivitas & Catatan Perubahan Data', 173, yPos + 5.5);

      return yPos + 8;
    };

    currentY = renderTableHeader(currentY);

    // --- 4. Table Body Generation ---
    if (filtered.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Tidak ada catatan audit log yang sesuai dengan kriteria filter.', 16, currentY + 8);
    } else {
      filtered.forEach((l, idx) => {
        const timeText = formatToWIB(l.timestamp);
        const userText = `${getLogUser(l)}\n[${l.userRole || 'USER'}]`;
        const modText = getLogModule(l);
        const actText = l.action || '-';

        let detailText = getLogDetails(l);
        if (l.oldValue || l.newValue) {
          detailText += `\n[Perubahan Data] Awal: ${l.oldValue || '-'}  ==>  Baru: ${l.newValue || '-'}`;
        }

        const userLines = doc.splitTextToSize(userText, 42);
        const modLines = doc.splitTextToSize(modText, 32);
        const detailLines = doc.splitTextToSize(detailText, 110);

        const maxLines = Math.max(userLines.length, modLines.length, detailLines.length, 1);
        const rowH = Math.max(maxLines * 4.2 + 4, 8);

        // Check page wrap
        if (currentY + rowH > pageHeight - 16) {
          doc.addPage();
          currentY = renderTableHeader(12);
        }

        // Row background
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252); // slate-50
          doc.rect(12, currentY, pageWidth - 24, rowH, 'F');
        }

        // Row borders
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.rect(12, currentY, pageWidth - 24, rowH, 'S');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(15, 23, 42); // slate-900

        doc.text(String(idx + 1), 14, currentY + 4.5);
        doc.text(timeText, 24, currentY + 4.5);
        doc.text(userLines, 62, currentY + 4.5);
        doc.text(modLines, 108, currentY + 4.5);

        // Highlight Action Text
        doc.setFont('helvetica', 'bold');
        if (actText.includes('DELETE') || actText.includes('DISPOSAL') || actText.includes('DENIED')) {
          doc.setTextColor(225, 29, 72); // rose-600
        } else if (actText.includes('CREATE')) {
          doc.setTextColor(16, 185, 129); // emerald-600
        } else {
          doc.setTextColor(14, 165, 233); // sky-600
        }
        doc.text(actText, 143, currentY + 4.5);

        // Details Text
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(30, 41, 59);
        doc.text(detailLines, 173, currentY + 4.5);

        currentY += rowH;
      });
    }

    // --- 5. Page Numbering & Footer ---
    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.setDrawColor(226, 232, 240);
      doc.line(12, pageHeight - 10, pageWidth - 12, pageHeight - 10);
      doc.text('IASSET KNO - Dokumen Laporan Resmi Audit Trail Security Log (ISO/IEC 27001 Compliance)', 12, pageHeight - 6);
      doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 12, pageHeight - 6, { align: 'right' });
    }

    const timeStampFile = new Date().toISOString().slice(0, 10);
    doc.save(`IASSET_KNO_AUDIT_LOG_REPORT_${timeStampFile}.pdf`);
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'ACCESS_DENIED':
      case 'UNAUTHORIZED_ACCESS':
        return (
          <span className="px-2.5 py-1 bg-rose-100 text-rose-800 text-[10px] font-extrabold rounded-md border border-rose-200 inline-flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> ACCESS DENIED
          </span>
        );
      case 'CREATE':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-md border border-emerald-200 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> BUAT BARU
          </span>
        );
      case 'UPDATE':
        return (
          <span className="px-2.5 py-1 bg-sky-100 text-sky-800 text-[10px] font-extrabold rounded-md border border-sky-200 inline-flex items-center gap-1">
            <FileText className="w-3 h-3" /> EDIT / UPDATE
          </span>
        );
      case 'DELETE':
      case 'DISPOSAL':
        return (
          <span className="px-2.5 py-1 bg-red-100 text-red-800 text-[10px] font-extrabold rounded-md border border-red-200 inline-flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> HAPUS / DISPOSAL
          </span>
        );
      case 'LOGIN':
        return (
          <span className="px-2.5 py-1 bg-indigo-100 text-indigo-800 text-[10px] font-extrabold rounded-md border border-indigo-200 inline-flex items-center gap-1">
            <UserCheck className="w-3 h-3" /> OTENTIKASI
          </span>
        );
      case 'INSPECTION':
      case 'VERIFICATION':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-[10px] font-extrabold rounded-md border border-amber-200 inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> QC / VERIFIKASI
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-800 text-[10px] font-extrabold rounded-md border border-slate-200">
            {action}
          </span>
        );
    }
  };

  const modules = Array.from(new Set(logs.map(l => getLogModule(l))));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-6 h-6 text-sky-600" />
            <h2 className="text-lg font-black text-slate-900">Audit Trail System & Operational Logs</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pencatatan real-time seluruh aktivitas operasional user, modul target yang diakses, hingga perubahan parameter keamanan secara transparan & immutable terikat pada <strong>Zona Waktu WIB (UTC+7)</strong>.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-600" /> WIB (Asia/Jakarta UTC+7)
          </div>
          <div className="px-3 py-1.5 bg-sky-50 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-sky-600" /> Total {filtered.length} Catatan Log
          </div>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="px-4 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-2 transition cursor-pointer active:scale-95"
              title="Download Laporan Resmi Audit Trail Format PDF"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Report</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 text-xs items-stretch sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Cari nama user operasional, role, modul target, atau detail aktivitas..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <div className="flex items-center gap-2 min-w-[200px]">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedModule}
              onChange={e => setSelectedModule(e.target.value)}
              className="w-full py-2 px-3 border border-slate-300 rounded-xl outline-none bg-white focus:border-sky-500 font-medium"
            >
              <option value="ALL">Semua Modul Target ({logs.length})</option>
              {modules.map(mod => (
                <option key={mod} value={mod}>{mod}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Audit Trail Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px] tracking-wider">
                <th className="p-4">Waktu Log</th>
                <th className="p-4">User Operasional</th>
                <th className="p-4">Role Operasional</th>
                <th className="p-4">Modul Target</th>
                <th className="p-4">Jenis Aksi</th>
                <th className="p-4">Detail Aktivitas & Parameter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Tidak ada log audit yang sesuai dengan kata kunci pencarian atau filter modul target.
                  </td>
                </tr>
              ) : (
                filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 font-mono text-slate-600 text-[11px] whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-slate-100 rounded border border-slate-200 font-bold">
                        {formatToWIB(l.timestamp)}
                      </span>
                    </td>
                    <td className="p-4 font-extrabold text-slate-900 whitespace-nowrap">
                      {getLogUser(l)}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-slate-100 font-mono text-[10px] font-extrabold text-slate-700 rounded-lg border border-slate-200">
                        {l.userRole}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60">
                        <Layers className="w-3 h-3 text-sky-600" />
                        {getLogModule(l)}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {getActionBadge(l.action)}
                    </td>
                    <td className="p-4 text-slate-700 max-w-md">
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900">{getLogDetails(l)}</p>
                        {l.oldValue && (
                          <p className="text-[11px] text-amber-700 font-mono bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60 inline-block mr-2">
                            Awal: {l.oldValue}
                          </p>
                        )}
                        {l.newValue && (
                          <p className="text-[11px] text-emerald-800 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60 inline-block">
                            Baru: {l.newValue}
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
