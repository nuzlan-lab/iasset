import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Box, Plus, Search, Filter, QrCode, Download, 
  Upload, Eye, Edit3, Trash2, ArrowLeftRight, ChevronLeft, 
  ChevronRight, ArrowUpDown, FileText, RefreshCw, Image as ImageIcon, X, Maximize2, MapPin,
  CheckCircle, Clock, ShieldCheck, LogOut, Check
} from 'lucide-react';
import { api } from '../../services/api';
import { Asset, AssetStatus, AssetCondition, CriticalityLevel, AssetTransfer } from '../../types';
import { BadgeStatus } from '../../components/common/BadgeStatus';
import { QrScannerModal } from '../../components/common/QrScannerModal';
import { ImportExportModal } from '../../components/common/ImportExportModal';
import { PrintableQrLabelModal } from '../../components/common/PrintableQrLabelModal';
import { AssetCreateEditModal } from './AssetCreateEditModal';
import { AssetTransferModal } from './AssetTransferModal';
import { PdfViewerModal } from '../../components/common/PdfViewerModal';
import { useAuth } from '../../context/AuthContext';

interface AssetListProps {
  onSelectAsset: (assetId: string) => void;
  initialSearch?: string;
  isTransferPage?: boolean;
}

export const AssetList: React.FC<AssetListProps> = ({ onSelectAsset, initialSearch = '', isTransferPage = false }) => {
  const { currentUser, canAccessModule } = useAuth();
  const [assets, setAssets] = useState<Asset[]>(() => api.getAssets());
  const [transfers, setTransfers] = useState<AssetTransfer[]>(() => api.getTransfers());
  const categories = api.getCategories();
  const locations = api.getLocations();

  const isTransferView = isTransferPage || initialSearch === 'TRANSFERRED';
  const [transferTab, setTransferTab] = useState<'APPROVED' | 'PENDING'>('APPROVED');

  // Filters & Search State
  const [searchTerm, setSearchTerm] = useState(initialSearch === 'TRANSFERRED' ? '' : initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedCondition, setSelectedCondition] = useState<string>('ALL');
  const [selectedCriticality, setSelectedCriticality] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals
  const [qrAsset, setQrAsset] = useState<Asset | null>(null);
  const [printableQrAsset, setPrintableQrAsset] = useState<Asset | null>(null);
  const [isAutoQrNotice, setIsAutoQrNotice] = useState<boolean>(false);
  const [importExportMode, setImportExportMode] = useState<'import' | 'export' | null>(null);
  const [editingAsset, setEditingAsset] = useState<Asset | null | 'NEW' | 'NEW_MUTASI'>(null);
  const [transferAsset, setTransferAsset] = useState<Asset | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ url: string; title: string; code: string; location: string } | null>(null);
  const [pdfViewerData, setPdfViewerData] = useState<{ url: string; title: string; fileName: string } | null>(null);

  const refreshAssetList = () => {
    setAssets(api.getAssets());
    setTransfers(api.getTransfers());
  };

  // Filtered Assets for standard registry
  const filteredAssets = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();
    return assets.filter(a => {
      const matchSearch = !term || 
        (a.name || '').toLowerCase().includes(term) ||
        (a.assetCode || '').toLowerCase().includes(term) ||
        (a.serialNumber || '').toLowerCase().includes(term) ||
        (a.responsiblePerson || '').toLowerCase().includes(term) ||
        (a.locationDetails?.terminal || '').toLowerCase().includes(term) ||
        (a.locationDetails?.equipmentLocation || '').toLowerCase().includes(term);

      const matchCat = selectedCategory === 'ALL' || a.category === selectedCategory;
      const matchStatus = selectedStatus === 'ALL' || a.status === selectedStatus;
      const matchCond = selectedCondition === 'ALL' || a.condition === selectedCondition;
      const matchCrit = selectedCriticality === 'ALL' || a.criticality === selectedCriticality;

      return matchSearch && matchCat && matchStatus && matchCond && matchCrit;
    });
  }, [assets, searchTerm, selectedCategory, selectedStatus, selectedCondition, selectedCriticality]);

  // Filtered Transfers
  const pendingTransfers = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();
    return transfers
      .filter(t => t.status === 'PENDING')
      .filter(t => !term || (t.assetName || '').toLowerCase().includes(term) || (t.assetCode || '').toLowerCase().includes(term) || (t.toLocation || '').toLowerCase().includes(term) || (t.requestedBy || '').toLowerCase().includes(term));
  }, [transfers, searchTerm]);

  const approvedTransfers = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();
    return transfers
      .filter(t => t.status === 'APPROVED' || t.status === 'COMPLETED')
      .filter(t => !term || (t.assetName || '').toLowerCase().includes(term) || (t.assetCode || '').toLowerCase().includes(term) || (t.toLocation || '').toLowerCase().includes(term) || (t.requestedBy || '').toLowerCase().includes(term));
  }, [transfers, searchTerm]);

  // Pagination Slice for Assets
  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage) || 1;
  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssets.slice(start, start + itemsPerPage);
  }, [filteredAssets, currentPage]);

  const handleDeleteAsset = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus aset "${name}" dari database Bandara Kualanamu?`)) {
      api.deleteAsset(id);
      refreshAssetList();
    }
  };

  const handleApproveTransfer = (transferId: string, assetName: string, isExit?: boolean) => {
    const approverName = currentUser?.name || 'Drs. H. Iskandar Muda, M.M.';
    api.approveTransfer(transferId, approverName);
    refreshAssetList();
    if (isExit) {
      alert(`Pengajuan mutasi keluar aset "${assetName}" telah DISETUJUI oleh ${approverName}. Aset telah secara otomatis dihapus dari database aset aktif.`);
    } else {
      alert(`Pengajuan mutasi aset "${assetName}" telah DISETUJUI oleh ${approverName}.`);
    }
  };

  const handleRejectTransfer = (transferId: string, assetName: string) => {
    const reason = prompt(`Masukkan alasan penolakan mutasi aset "${assetName}":`) || 'Ditolak oleh Management';
    const approverName = currentUser?.name || 'Drs. H. Iskandar Muda, M.M.';
    api.rejectTransfer(transferId, approverName, reason);
    refreshAssetList();
    alert(`Pengajuan mutasi aset "${assetName}" telah DITOLAK.`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            {isTransferView ? <ArrowLeftRight className="w-6 h-6 text-amber-600" /> : <Box className="w-6 h-6 text-sky-600" />}
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              {isTransferView ? 'Mutasi Asset & Transfer Lokasi Bandara KNO' : 'Asset Registry Cabang KNO'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isTransferView 
              ? `Total ${approvedTransfers.length} Mutasi Disetujui | ${pendingTransfers.length} Pengajuan Menunggu Persetujuan Management`
              : `Total ${filteredAssets.length} Aset Terfilter (Dari ${assets.length} Aset Terdaftar)`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canAccessModule('Asset Management Write') && (
            <button
              onClick={() => setEditingAsset(isTransferView ? 'NEW_MUTASI' : 'NEW')}
              className={`w-full sm:w-auto px-4 py-2.5 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-sm transition cursor-pointer ${
                isTransferView ? 'bg-amber-600 hover:bg-amber-500' : 'bg-sky-600 hover:bg-sky-500'
              }`}
            >
              <Plus className="w-4 h-4" />
              {isTransferView ? 'Registrasi Mutasi Aset Bandara KNO' : 'Registrasi Aset Baru'}
            </button>
          )}

          <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
            <button
              onClick={() => setImportExportMode('export')}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 border border-slate-300 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" /> Ekspor
            </button>

            <button
              onClick={() => setImportExportMode('import')}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 border border-slate-300 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-slate-600" /> Impor CSV
            </button>
          </div>
        </div>
      </div>

      {/* Tabs specifically for Mutasi Asset Page */}
      {isTransferView && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setTransferTab('APPROVED')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition cursor-pointer ${
              transferTab === 'APPROVED'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <CheckCircle className="w-4 h-4 text-emerald-300" />
            <span>Data List Mutasi Aset (Disetujui)</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              transferTab === 'APPROVED' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}>
              {approvedTransfers.length}
            </span>
          </button>

          <button
            onClick={() => setTransferTab('PENDING')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition cursor-pointer ${
              transferTab === 'PENDING'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-200" />
            <span>Pengajuan Menunggu Persetujuan Management</span>
            {pendingTransfers.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white animate-pulse">
                {pendingTransfers.length}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          
          {/* Search Box */}
          <div className="relative md:col-span-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              placeholder="Cari nama, kode, lokasi..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 outline-none"
            />
          </div>

          {!isTransferView && (
            <>
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
                className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white font-medium text-slate-700 outline-none"
              >
                <option value="ALL">Semua Kategori ({categories.length})</option>
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
                className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white font-medium text-slate-700 outline-none"
              >
                <option value="ALL">Semua Status Aset</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="UNDER MAINTENANCE">UNDER MAINTENANCE</option>
                <option value="DAMAGED">DAMAGED</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="TRANSFERRED">TRANSFERRED</option>
                <option value="DISPOSED">DISPOSED</option>
              </select>

              {/* Condition Filter */}
              <select
                value={selectedCondition}
                onChange={(e) => { setSelectedCondition(e.target.value); setCurrentPage(1); }}
                className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white font-medium text-slate-700 outline-none"
              >
                <option value="ALL">Semua Kondisi Fisik</option>
                <option value="GOOD">GOOD (Baik)</option>
                <option value="FAIR">FAIR (Cukup)</option>
                <option value="POOR">POOR (Kurang)</option>
                <option value="CRITICAL">CRITICAL (Kritis)</option>
              </select>

              {/* Criticality Filter */}
              <select
                value={selectedCriticality}
                onChange={(e) => { setSelectedCriticality(e.target.value); setCurrentPage(1); }}
                className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white font-medium text-slate-700 outline-none"
              >
                <option value="ALL">Semua Level Criticality</option>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </>
          )}

        </div>
      </div>

      {/* RENDER TRANSFER LIST IF IN TRANSFER VIEW */}
      {isTransferView ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {transferTab === 'APPROVED' ? (
            /* DATA LIST MUTASI ASET (DISETUJUI) */
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-extrabold tracking-wider">
                    <th className="p-3.5">Tanggal Mutasi</th>
                    <th className="p-3.5">Kode & Nama Aset</th>
                    <th className="p-3.5">Tipe Mutasi</th>
                    <th className="p-3.5">Asal & Tujuan Mutasi</th>
                    <th className="p-3.5">Pemohon</th>
                    <th className="p-3.5">Disetujui Oleh (Management)</th>
                    <th className="p-3.5 text-center">Berita Acara (PDF)</th>
                    <th className="p-3.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {approvedTransfers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-10 text-center text-slate-400">
                        Belum ada data mutasi aset yang telah disetujui.
                      </td>
                    </tr>
                  ) : (
                    approvedTransfers.map((t) => (
                      <tr key={t.id} className="hover:bg-sky-50/40 transition">
                        <td className="p-3.5 font-mono text-slate-600 font-bold">{t.transferDate}</td>
                        <td className="p-3.5">
                          <div className="font-mono font-bold text-sky-700">{t.assetCode || 'KNO-ASSET'}</div>
                          <div className="font-bold text-slate-900">{t.assetName}</div>
                        </td>
                        <td className="p-3.5">
                          {t.transferType === 'EXTERNAL_EXIT' ? (
                            <span className="px-2.5 py-1 bg-rose-100 text-rose-800 font-extrabold text-[10px] rounded-lg flex items-center gap-1 w-fit">
                              <LogOut className="w-3 h-3 text-rose-600" />
                              <span>MUTASI KELUAR BANDARA</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 bg-sky-100 text-sky-800 font-extrabold text-[10px] rounded-lg flex items-center gap-1 w-fit">
                              <ArrowLeftRight className="w-3 h-3 text-sky-600" />
                              <span>Mutasi Internal KNO</span>
                            </span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <div className="text-slate-500 text-[11px]">Asal: <strong className="text-slate-800">{t.fromLocation}</strong></div>
                          <div className="text-slate-900 font-extrabold text-xs">Tujuan: {t.toLocation}</div>
                        </td>
                        <td className="p-3.5 font-semibold text-slate-800">{t.requestedBy}</td>
                        <td className="p-3.5">
                          <div className="font-extrabold text-emerald-800 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{t.approvedBy || 'Director Management'}</span>
                          </div>
                        </td>
                        <td className="p-3.5 text-center">
                          {t.beritaAcaraPdfUrl ? (
                            <button
                              onClick={() => setPdfViewerData({
                                url: t.beritaAcaraPdfUrl!,
                                title: `Berita Acara Mutasi - ${t.assetName}`,
                                fileName: t.beritaAcaraFileName || 'Berita_Acara_Mutasi_KNO.pdf'
                              })}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition cursor-pointer mx-auto"
                            >
                              <FileText className="w-3.5 h-3.5 text-rose-600" />
                              <span>Lihat BA (PDF)</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[10px]">-</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-extrabold text-[10px] rounded-lg">
                            APPROVED
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* PENGAJUAN MENUNGGU PERSETUJUAN MANAGEMENT */
            <div className="p-4 space-y-4">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Berikut adalah pengajuan mutasi aset yang memerlukan persetujuan user role Management. Setelah disetujui, mutasi akan tampil di Data List Mutasi Aset.</span>
              </div>

              {pendingTransfers.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-slate-200">
                  Tidak ada pengajuan mutasi aset yang menunggu persetujuan.
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingTransfers.map((t) => (
                    <div key={t.id} className="bg-white p-4 rounded-xl border border-amber-300 shadow-2xs space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div>
                          <span className="font-mono font-bold text-sky-700 text-xs">{t.assetCode || 'KNO-ASSET'}</span>
                          <h4 className="font-extrabold text-slate-900 text-sm">{t.assetName}</h4>
                          <p className="text-[11px] text-slate-500">Tanggal Pengajuan: <strong>{t.transferDate}</strong> | Pemohon: <strong>{t.requestedBy}</strong></p>
                        </div>
                        {t.transferType === 'EXTERNAL_EXIT' ? (
                          <span className="px-3 py-1 bg-rose-100 text-rose-900 font-black text-xs rounded-lg flex items-center gap-1.5 border border-rose-200 w-fit">
                            <LogOut className="w-4 h-4 text-rose-600" />
                            <span>MUTASI KELUAR BANDARA KUALANAMU</span>
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-sky-100 text-sky-900 font-black text-xs rounded-lg flex items-center gap-1.5 border border-sky-200 w-fit">
                            <ArrowLeftRight className="w-4 h-4 text-sky-600" />
                            <span>Mutasi Internal KNO</span>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-slate-500 font-bold block text-[10px]">LOKASI ASAL:</span>
                          <span className="font-bold text-slate-800">{t.fromLocation}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 font-bold block text-[10px]">LOKASI TUJUAN MUTASI:</span>
                          <span className="font-extrabold text-slate-900">{t.toLocation}</span>
                        </div>
                        <div>
                          <span className="text-amber-800 font-extrabold block text-[10px]">USER MANAGEMENT PERSETUJUAN:</span>
                          <span className="font-black text-amber-950 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                            {t.approvedBy || 'Management User'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 font-bold block text-[10px]">CATATAN:</span>
                          <span className="font-medium text-slate-700">{t.notes || '-'}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        {t.beritaAcaraPdfUrl ? (
                          <button
                            type="button"
                            onClick={() => setPdfViewerData({
                              url: t.beritaAcaraPdfUrl!,
                              title: `Berita Acara Mutasi - ${t.assetName}`,
                              fileName: t.beritaAcaraFileName || 'Berita_Acara_Mutasi_KNO.pdf'
                            })}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <FileText className="w-4 h-4 text-rose-600" />
                            <span>Lihat Berita Acara (PDF)</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-medium">Tanpa Lampiran BA</span>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRejectTransfer(t.id, t.assetName)}
                            className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-900 font-extrabold rounded-xl text-xs transition cursor-pointer flex items-center gap-1"
                          >
                            <X className="w-4 h-4" /> Tolak
                          </button>

                          <button
                            type="button"
                            onClick={() => handleApproveTransfer(t.id, t.assetName, t.transferType === 'EXTERNAL_EXIT')}
                            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs transition shadow-sm cursor-pointer flex items-center gap-1.5"
                          >
                            <Check className="w-4 h-4" /> Setujui (Approve)
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* STANDARD ASSET REGISTRY VIEW */
        <>
          {/* MOBILE SMARTPHONE VIEW */}
          <div className="block md:hidden space-y-3">
            {paginatedAssets.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center border border-slate-200 text-slate-400 text-xs">
                Tidak ditemukan aset dengan filter tersebut.
              </div>
            ) : (
              paginatedAssets.map((a) => (
                <div 
                  key={a.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 hover:border-sky-300 transition"
                >
                  <div className="flex gap-3 items-start">
                    <button
                      type="button"
                      onClick={() => setLightboxPhoto({ 
                        url: a.photoUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80', 
                        title: a.name, 
                        code: a.assetCode,
                        location: `${a.locationDetails?.terminal || ''} - ${a.locationDetails?.area || ''}`
                      })}
                      className="relative group block w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-xs cursor-pointer"
                    >
                      <img 
                        src={a.photoUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80'} 
                        alt={a.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <Maximize2 className="w-4 h-4 text-white" />
                      </div>
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <button
                          onClick={() => onSelectAsset(a.id)}
                          className="font-mono font-black text-sky-700 text-xs hover:underline truncate"
                        >
                          {a.assetCode}
                        </button>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">{a.serialNumber}</span>
                      </div>
                      <h4 
                        onClick={() => onSelectAsset(a.id)}
                        className="font-bold text-slate-900 text-xs line-clamp-2 mt-0.5 cursor-pointer hover:text-sky-700"
                      >
                        {a.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-medium mt-0.5">{a.brand} {a.model}</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-2.5 space-y-1.5 text-[11px] border border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Kategori:</span>
                      <span className="font-bold text-slate-800">{a.category}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium flex items-center gap-1 shrink-0">
                        <MapPin className="w-3 h-3 text-sky-600" /> Lokasi:
                      </span>
                      <span className="font-bold text-slate-800 truncate text-right">
                        {a.locationDetails?.terminal} ({a.locationDetails?.area})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <BadgeStatus status={a.status} size="sm" />
                      <BadgeStatus status={a.condition} size="sm" />
                      {a.beritaAcaraPdfUrl && (
                        <button
                          type="button"
                          onClick={() => setPdfViewerData({
                            url: a.beritaAcaraPdfUrl!,
                            title: `Berita Acara Mutasi - ${a.name}`,
                            fileName: a.beritaAcaraFileName || 'Berita_Acara_Mutasi_KNO.pdf'
                          })}
                          className="px-2 py-0.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-md text-[10px] font-bold flex items-center gap-1 transition"
                        >
                          <FileText className="w-3 h-3 text-rose-600" />
                          <span>BA (PDF)</span>
                        </button>
                      )}
                    </div>
                    <div className="font-mono font-extrabold text-slate-900 text-xs">
                      IDR {a.currentValue ? (a.currentValue / 1000000).toFixed(1) + ' Jt' : '-'}
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => onSelectAsset(a.id)}
                      className="py-2.5 bg-sky-50 text-sky-700 hover:bg-sky-100 font-bold rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] transition cursor-pointer"
                      title="Lihat Detail"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Detail</span>
                    </button>

                    <button
                      onClick={() => {
                        setPrintableQrAsset(a);
                        setIsAutoQrNotice(false);
                      }}
                      className="py-2.5 bg-amber-50 text-amber-700 hover:bg-amber-100 font-bold rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] transition cursor-pointer"
                      title="Cetak QR Label"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>QR Label</span>
                    </button>

                    {canAccessModule('Asset Management Write') && (
                      <>
                        <button
                          onClick={() => setEditingAsset(a)}
                          className="py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] transition cursor-pointer"
                          title="Edit Aset"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => setTransferAsset(a)}
                          className="py-2.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] transition cursor-pointer"
                          title="Mutasi Lokasi"
                        >
                          <ArrowLeftRight className="w-4 h-4" />
                          <span>Mutasi</span>
                        </button>

                        <button
                          onClick={() => handleDeleteAsset(a.id, a.name)}
                          className="py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] transition cursor-pointer"
                          title="Hapus Aset"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Hapus</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* DESKTOP DATA TABLE VIEW */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-extrabold tracking-wider">
                    <th className="p-3.5 w-14">Foto</th>
                    <th className="p-3.5">Kode / QR Aset</th>
                    <th className="p-3.5">Nama & Merk Aset</th>
                    <th className="p-3.5">Kategori & Sub</th>
                    <th className="p-3.5">Lokasi Bandara</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Kondisi</th>
                    <th className="p-3.5">Criticality</th>
                    <th className="p-3.5 text-right">Nilai Saat Ini</th>
                    <th className="p-3.5 text-center">Aksi Management</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {paginatedAssets.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-10 text-center text-slate-400">
                        Tidak ditemukan aset dengan filter tersebut.
                      </td>
                    </tr>
                  ) : (
                    paginatedAssets.map((a) => (
                      <tr key={a.id} className="hover:bg-sky-50/40 transition">
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => setLightboxPhoto({ 
                              url: a.photoUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80', 
                              title: a.name, 
                              code: a.assetCode,
                              location: `${a.locationDetails?.terminal || ''} - ${a.locationDetails?.area || ''}`
                            })}
                            className="relative group block w-11 h-11 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs hover:ring-2 hover:ring-sky-500 transition cursor-pointer shrink-0"
                            title="Klik untuk perbesar foto aset"
                          >
                            <img 
                              src={a.photoUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80'} 
                              alt={a.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                            />
                          </button>
                        </td>

                        <td className="p-3.5">
                          <button
                            onClick={() => onSelectAsset(a.id)}
                            className="font-mono font-bold text-sky-700 hover:underline block text-left"
                          >
                            {a.assetCode}
                          </button>
                          <span className="text-[10px] text-slate-400 font-mono">{a.serialNumber}</span>
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900">{a.name}</div>
                          <div className="text-[11px] text-slate-500">{a.brand} {a.model}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="text-slate-800 font-semibold">{a.category}</div>
                          <div className="text-[10px] text-slate-400">{a.subCategory}</div>
                        </td>
                        <td className="p-3.5">
                          <div className="text-slate-800 font-semibold">{a.locationDetails?.terminal}</div>
                          <div className="text-[10px] text-slate-500 truncate max-w-[150px]">
                            {a.locationDetails?.equipmentLocation || a.locationDetails?.area}
                          </div>
                        </td>
                        <td className="p-3.5"><BadgeStatus status={a.status} size="sm" /></td>
                        <td className="p-3.5"><BadgeStatus status={a.condition} size="sm" /></td>
                        <td className="p-3.5"><BadgeStatus status={a.criticality} size="sm" /></td>
                        <td className="p-3.5 text-right font-mono font-bold text-slate-900">
                          IDR {a.currentValue ? (a.currentValue / 1000000).toFixed(1) + ' Jt' : '-'}
                        </td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {a.beritaAcaraPdfUrl && (
                              <button
                                onClick={() => setPdfViewerData({
                                  url: a.beritaAcaraPdfUrl!,
                                  title: `Berita Acara Mutasi - ${a.name}`,
                                  fileName: a.beritaAcaraFileName || 'Berita_Acara_Mutasi_KNO.pdf'
                                })}
                                className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition cursor-pointer"
                                title="Lihat Dokumen Berita Acara (PDF)"
                              >
                                <FileText className="w-4 h-4 text-rose-600" />
                              </button>
                            )}
                            <button
                              onClick={() => onSelectAsset(a.id)}
                              className="p-1.5 text-sky-600 hover:bg-sky-100 rounded-lg transition cursor-pointer"
                              title="Lihat Detail Lifecycle Aset"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setPrintableQrAsset(a);
                                setIsAutoQrNotice(false);
                              }}
                              className="p-1.5 text-amber-600 hover:bg-amber-100 rounded-lg transition cursor-pointer"
                              title="Cetak Label QR Code Unik Aset"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                            {canAccessModule('Asset Management Write') && (
                              <>
                                <button
                                  onClick={() => setEditingAsset(a)}
                                  className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                                  title="Edit Data Aset"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setTransferAsset(a)}
                                  className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                                  title="Transfer / Mutasi Lokasi"
                                >
                                  <ArrowLeftRight className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteAsset(a.id, a.name)}
                                  className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition cursor-pointer"
                                  title="Hapus Aset"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">
                Halaman {currentPage} dari {totalPages} ({filteredAssets.length} total data)
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 bg-white border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-100 transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-bold px-2">{currentPage}</span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 bg-white border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-100 transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* LIGHTBOX PHOTO PREVIEW MODAL */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-4 sm:p-5 max-w-xl w-full border border-slate-200 shadow-2xl space-y-4 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <span className="font-mono font-extrabold text-sky-700 text-xs">{lightboxPhoto.code}</span>
                  <h3 className="font-extrabold text-slate-900 text-sm line-clamp-1">{lightboxPhoto.title}</h3>
                  <p className="text-[11px] text-slate-500">{lightboxPhoto.location}</p>
                </div>
                <button
                  onClick={() => setLightboxPhoto(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl overflow-hidden bg-slate-900 max-h-[60vh] flex items-center justify-center">
                <img
                  src={lightboxPhoto.url}
                  alt={lightboxPhoto.title}
                  className="w-full h-full object-contain max-h-[60vh]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Code Tag Modal */}
      {qrAsset && (
        <QrScannerModal
          isOpen={true}
          onClose={() => setQrAsset(null)}
          assetToDisplay={qrAsset}
        />
      )}

      {/* Export / Import Modal */}
      {importExportMode && (
        <ImportExportModal
          isOpen={true}
          onClose={() => setImportExportMode(null)}
          mode={importExportMode}
          moduleName="assets"
          dataToExport={filteredAssets}
        />
      )}

      {/* Create / Edit Asset Modal */}
      {editingAsset && (
        <AssetCreateEditModal
          isOpen={true}
          onClose={() => setEditingAsset(null)}
          assetToEdit={(editingAsset === 'NEW' || editingAsset === 'NEW_MUTASI') ? null : editingAsset}
          isTransferMode={isTransferView || editingAsset === 'NEW_MUTASI'}
          titleOverride={
            (isTransferView || editingAsset === 'NEW_MUTASI')
              ? 'Registrasi Mutasi Aset Bandara KNO'
              : undefined
          }
          onSaved={(savedAsset, isNew) => {
            refreshAssetList();
            setEditingAsset(null);
            if (isNew && savedAsset) {
              setPrintableQrAsset(savedAsset);
              setIsAutoQrNotice(true);
            }
          }}
        />
      )}

      {/* PDF Berita Acara Viewer Modal */}
      <PdfViewerModal
        isOpen={!!pdfViewerData}
        onClose={() => setPdfViewerData(null)}
        pdfUrl={pdfViewerData?.url}
        title={pdfViewerData?.title}
        fileName={pdfViewerData?.fileName}
      />

      {/* Official Printable QR Label Modal */}
      {printableQrAsset && (
        <PrintableQrLabelModal
          isOpen={true}
          onClose={() => {
            setPrintableQrAsset(null);
            setIsAutoQrNotice(false);
          }}
          asset={printableQrAsset}
          autoOpenNotice={isAutoQrNotice}
        />
      )}

      {/* Transfer Asset Modal */}
      {transferAsset && (
        <AssetTransferModal
          isOpen={true}
          onClose={() => setTransferAsset(null)}
          asset={transferAsset}
          onTransferred={() => {
            refreshAssetList();
            setTransferAsset(null);
          }}
        />
      )}

    </div>
  );
};
