import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowLeftRight, CheckCircle2, FileText, Upload, Trash2, Eye, ShieldCheck, LogOut } from 'lucide-react';
import { api } from '../../services/api';
import { Asset } from '../../types';
import { PdfViewerModal } from '../../components/common/PdfViewerModal';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset;
  onTransferred: () => void;
}

export const AssetTransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  asset,
  onTransferred
}) => {
  const locations = api.getLocations();
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Management Users for approval dropdown
  const allUsers = api.getUsers();
  const managementUsers = allUsers.filter(u => u.role === 'MANAGEMENT' || u.role === 'SUPER ADMIN');
  const defaultApprover = managementUsers[0]?.name || 'Drs. H. Iskandar Muda, M.M.';

  const [transferType, setTransferType] = useState<'INTERNAL' | 'EXTERNAL_EXIT'>('INTERNAL');
  const [selectedApprover, setSelectedApprover] = useState<string>(defaultApprover);
  const [toLocation, setToLocation] = useState(locations[1]?.terminal || 'Terminal Kedatangan - Baggage Claim');
  const [notes, setNotes] = useState('');
  const [pdfUrl, setPdfUrl] = useState<string>(asset.beritaAcaraPdfUrl || '');
  const [pdfFileName, setPdfFileName] = useState<string>(asset.beritaAcaraFileName || '');
  const [showPdfViewer, setShowPdfViewer] = useState(false);

  if (!isOpen) return null;

  const handleTransferTypeChange = (type: 'INTERNAL' | 'EXTERNAL_EXIT') => {
    setTransferType(type);
    if (type === 'EXTERNAL_EXIT') {
      setToLocation('Luar Bandara Kualanamu (Mutasi Keluar)');
    } else {
      setToLocation(locations[1]?.terminal || 'Terminal Kedatangan - Baggage Claim');
    }
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      alert('Format berkas Berita Acara harus berupa dokumen PDF (.pdf).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPdfUrl(dataUrl);
      setPdfFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targetLocName = transferType === 'EXTERNAL_EXIT' 
      ? (toLocation || 'Luar Bandara Kualanamu (Mutasi Keluar)') 
      : toLocation;

    // Create transfer in PENDING status for Management approval
    const newTransfer = api.createTransfer({
      assetId: asset.id,
      assetCode: asset.assetCode,
      assetName: asset.name,
      fromLocation: asset.locationDetails?.terminal || 'Terminal Bandara KNO',
      toLocation: targetLocName,
      fromDepartment: asset.department || 'Airport Operations',
      toDepartment: asset.department || 'Airport Operations',
      requestedBy: asset.responsiblePerson || 'Asset Admin KNO',
      approvedBy: selectedApprover,
      transferDate: new Date().toISOString().split('T')[0],
      status: 'PENDING',
      transferType: transferType,
      notes: notes || `Pengajuan Mutasi ${transferType === 'EXTERNAL_EXIT' ? 'Keluar Bandara KNO' : 'Internal Terminal KNO'}`,
      beritaAcaraPdfUrl: pdfUrl,
      beritaAcaraFileName: pdfFileName
    });

    // Send system notification to selected Management user
    api.addNotification({
      title: transferType === 'EXTERNAL_EXIT' ? 'Pengajuan Mutasi Keluar Bandara' : 'Pengajuan Mutasi Aset',
      message: `Pengajuan mutasi aset ${asset.assetCode} (${asset.name}) ${transferType === 'EXTERNAL_EXIT' ? 'KELUAR BANDARA KNO' : 'ke ' + targetLocName} membutuhkan persetujuan Anda (${selectedApprover}).`,
      type: 'APPROVAL_PENDING',
      severity: 'WARNING',
      link: '/assets/transfers'
    });

    // Save PDF on asset metadata if uploaded
    if (pdfUrl) {
      api.saveAsset({
        ...asset,
        beritaAcaraPdfUrl: pdfUrl,
        beritaAcaraFileName: pdfFileName
      });
    }

    alert(`Pengajuan mutasi aset telah berhasil disimpan dan dikirim ke ${selectedApprover} (Management) untuk persetujuan.`);
    onTransferred();
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-8"
            >
              <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ArrowLeftRight className="w-5 h-5 text-sky-400" />
                  <h3 className="font-bold text-sm">Registrasi & Pengajuan Mutasi Aset</h3>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <input
                type="file"
                ref={pdfInputRef}
                onChange={handlePdfUpload}
                accept="application/pdf,.pdf"
                className="hidden"
              />

              <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
                {/* Info Aset Terpilih */}
                <div className="p-3 bg-sky-50 rounded-xl border border-sky-200">
                  <p className="font-mono font-bold text-sky-900">{asset.assetCode}</p>
                  <p className="font-bold text-slate-900 text-sm">{asset.name}</p>
                  <p className="text-slate-500 mt-1">Lokasi Asal: <strong>{asset.locationDetails?.terminal || 'KNO'}</strong> ({asset.locationDetails?.area || '-'})</p>
                </div>

                {/* Tipe Mutasi Aset */}
                <div className="space-y-2">
                  <label className="block font-bold text-slate-800 text-xs">
                    Tipe Mutasi Aset <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleTransferTypeChange('INTERNAL')}
                      className={`p-3 rounded-xl border font-bold text-left flex flex-col gap-1 transition cursor-pointer ${
                        transferType === 'INTERNAL'
                          ? 'bg-sky-50 border-sky-500 text-sky-900 ring-2 ring-sky-500/30'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-black text-xs">
                        <ArrowLeftRight className="w-4 h-4 text-sky-600" />
                        <span>Mutasi Internal KNO</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-normal">Transfer antar terminal / area internal bandara</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTransferTypeChange('EXTERNAL_EXIT')}
                      className={`p-3 rounded-xl border font-bold text-left flex flex-col gap-1 transition cursor-pointer ${
                        transferType === 'EXTERNAL_EXIT'
                          ? 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-500/30'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-black text-xs text-rose-700">
                        <LogOut className="w-4 h-4 text-rose-600" />
                        <span>Mutasi Keluar Bandara</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-normal">Pengeluaran aset dari area Bandara Kualanamu</span>
                    </button>
                  </div>
                </div>

                {/* Pilih User Management untuk Persetujuan */}
                <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5">
                  <label className="block font-extrabold text-amber-950 text-xs flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Pilih User Management untuk Persetujuan <span className="text-rose-600">*</span></span>
                  </label>
                  <select
                    required
                    value={selectedApprover}
                    onChange={(e) => setSelectedApprover(e.target.value)}
                    className="w-full px-3 py-2 border border-amber-300 rounded-xl bg-white font-extrabold text-slate-900 outline-none focus:ring-2 focus:ring-amber-500 text-xs"
                  >
                    {managementUsers.map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name} - ({u.department || 'Executive Board'}) [{u.role}]
                      </option>
                    ))}
                    {managementUsers.length === 0 && (
                      <option value="Drs. H. Iskandar Muda, M.M.">Drs. H. Iskandar Muda, M.M. - (Director) [MANAGEMENT]</option>
                    )}
                  </select>
                  <p className="text-[10px] text-amber-800 font-medium">
                    * Pengajuan mutasi akan dikirimkan ke user Management ini dan menunggu approval sebelum aktif.
                  </p>
                </div>

                {/* Tujuan Mutasi */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {transferType === 'EXTERNAL_EXIT' ? 'Lokasi Tujuan Mutasi Keluar Bandara' : 'Tujuan Mutasi Aset (Diisi Manual)'} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={toLocation}
                    onChange={e => setToLocation(e.target.value)}
                    placeholder="Ketik lokasi / vendor / instansi / terminal tujuan mutasi..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-extrabold text-slate-900 bg-white text-xs focus:ring-2 focus:ring-sky-500"
                  />
                  {transferType === 'INTERNAL' && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] text-slate-500 font-bold">Preset Lokasi:</span>
                      {locations.map(l => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setToLocation(`${l.terminal} - ${l.area}`)}
                          className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-semibold border border-slate-200 transition cursor-pointer"
                        >
                          {l.terminal}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Upload Berita Acara PDF */}
                <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 space-y-2">
                  <label className="block font-bold text-rose-950 text-xs flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-rose-600" />
                    <span>Upload Berita Acara Mutasi (Format PDF)</span>
                  </label>

                  <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-rose-200">
                    <span className="font-semibold text-slate-800 truncate text-[11px]">
                      {pdfFileName || 'Belum ada Berita Acara PDF'}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {pdfUrl && (
                        <button
                          type="button"
                          onClick={() => setShowPdfViewer(true)}
                          className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-md flex items-center gap-1 text-[11px]"
                        >
                          <Eye className="w-3.5 h-3.5" /> Lihat
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => pdfInputRef.current?.click()}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-md flex items-center gap-1 text-[11px]"
                      >
                        <Upload className="w-3.5 h-3.5" /> Upload
                      </button>
                      {pdfUrl && (
                        <button
                          type="button"
                          onClick={() => { setPdfUrl(''); setPdfFileName(''); }}
                          className="p-1 bg-rose-100 text-rose-700 hover:bg-rose-200 rounded-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Catatan / Alasan Mutasi</label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Catatan atau alasan mutasi aset..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl h-20 outline-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                  <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-xl font-bold cursor-pointer">
                    Batal
                  </button>
                  <button type="submit" className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs cursor-pointer">
                    <CheckCircle2 className="w-4 h-4" /> Simpan dan Ajukan
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PdfViewerModal
        isOpen={showPdfViewer}
        onClose={() => setShowPdfViewer(false)}
        pdfUrl={pdfUrl}
        fileName={pdfFileName || 'Berita_Acara_Mutasi_KNO.pdf'}
        title={`Berita Acara Transfer - ${asset.name}`}
      />
    </>
  );
};
