import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Save, Box, Camera, Upload, Trash2, SwitchCamera, 
  Image as ImageIcon, CheckCircle, FileText, Eye, Layers, ArrowLeftRight,
  ShieldCheck, LogOut
} from 'lucide-react';
import { api } from '../../services/api';
import { Asset, AssetStatus, AssetCondition } from '../../types';
import { PdfViewerModal } from '../../components/common/PdfViewerModal';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  assetToEdit?: Asset | null;
  onSaved: (savedAsset: Asset, isNew: boolean) => void;
  isTransferMode?: boolean;
  titleOverride?: string;
}

export const AssetCreateEditModal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  assetToEdit,
  onSaved,
  isTransferMode = false,
  titleOverride
}) => {
  const categories = api.getCategories();
  const locations = api.getLocations();
  const allExistingAssets = api.getAssets();

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Live WebCam State
  const [showLiveCamera, setShowLiveCamera] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // PDF Preview Modal State
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [selectedExistingAssetId, setSelectedExistingAssetId] = useState<string>('');

  // Management Users for approval dropdown
  const allUsers = api.getUsers();
  const managementUsers = allUsers.filter(u => u.role === 'MANAGEMENT' || u.role === 'SUPER ADMIN');
  const defaultApprover = managementUsers[0]?.name || 'Drs. H. Iskandar Muda, M.M.';
  const [selectedManagementUser, setSelectedManagementUser] = useState<string>(defaultApprover);
  const [transferType, setTransferType] = useState<'INTERNAL' | 'EXTERNAL_EXIT'>('INTERNAL');

  // Manual Target Location State
  const [manualTargetLocation, setManualTargetLocation] = useState<string>(() => {
    if (assetToEdit?.locationDetails) {
      return `${assetToEdit.locationDetails.terminal} - ${assetToEdit.locationDetails.area}`;
    }
    return locations[0] ? `${locations[0].terminal} - ${locations[0].area}` : 'Terminal Kedatangan 1A';
  });

  const [formData, setFormData] = useState<Partial<Asset>>(() => {
    if (assetToEdit) return { ...assetToEdit };
    return {
      name: '',
      assetCode: '',
      category: categories[0]?.name || 'Baggage Handling System (BHS)',
      subCategory: 'Check-in Conveyor',
      brand: '',
      model: '',
      serialNumber: '',
      manufacturer: '',
      year: new Date().getFullYear(),
      purchaseDate: new Date().toISOString().split('T')[0],
      purchasePrice: 100000000,
      currentValue: 100000000,
      warrantyYears: 3,
      warrantyExpiry: new Date(Date.now() + 3 * 365 * 86400000).toISOString().split('T')[0],
      vendorName: 'PT Vendor KNO',
      department: 'Technical & Airport Operations',
      division: 'Facility Maintenance',
      locationId: locations[0]?.id || 'loc-1',
      responsiblePerson: 'Ahmad Fauzi (Teknisi Senior)',
      status: isTransferMode ? 'TRANSFERRED' : 'ACTIVE',
      condition: 'GOOD',
      criticality: 'MEDIUM',
      maintenanceScheduleType: 'Monthly',
      photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80',
      beritaAcaraPdfUrl: '',
      beritaAcaraFileName: ''
    };
  });

  // Filter operational assets in the currently selected category
  const existingAssetsInCategory = useMemo(() => {
    return allExistingAssets.filter(a => a.category === formData.category);
  }, [allExistingAssets, formData.category]);

  const selectedExistingAsset = useMemo(() => {
    return allExistingAssets.find(a => a.id === selectedExistingAssetId);
  }, [allExistingAssets, selectedExistingAssetId]);

  if (!isOpen) return null;

  // Select an existing operational asset from the category list
  const handleSelectExistingAsset = (assetId: string) => {
    setSelectedExistingAssetId(assetId);
    if (!assetId) return;

    const found = allExistingAssets.find(a => a.id === assetId);
    if (found) {
      if (found.locationDetails) {
        setManualTargetLocation(`${found.locationDetails.terminal} - ${found.locationDetails.area}`);
      }
      setFormData(prev => ({
        ...prev,
        name: found.name,
        brand: found.brand || prev.brand,
        model: found.model || prev.model,
        serialNumber: found.serialNumber || prev.serialNumber,
        subCategory: found.subCategory || prev.subCategory,
        locationId: found.locationId || prev.locationId,
        department: found.department || prev.department,
        division: found.division || prev.division,
        responsiblePerson: found.responsiblePerson || prev.responsiblePerson,
        photoUrl: found.photoUrl || prev.photoUrl,
        condition: found.condition || prev.condition,
        criticality: found.criticality || prev.criticality,
        operationalStatus: found.operationalStatus || prev.operationalStatus,
        beritaAcaraPdfUrl: found.beritaAcaraPdfUrl || prev.beritaAcaraPdfUrl,
        beritaAcaraFileName: found.beritaAcaraFileName || prev.beritaAcaraFileName,
        notes: isTransferMode
          ? `Mutasi Aset dari Aset Eksisting ${found.assetCode} (${found.name})`
          : prev.notes
      }));
    }
  };

  // Upload PDF Berita Acara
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
      setFormData(prev => ({
        ...prev,
        beritaAcaraPdfUrl: dataUrl,
        beritaAcaraFileName: file.name
      }));
    };
    reader.readAsDataURL(file);
  };

  // Process Image File / Camera Input & Compress
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 800;
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setFormData((prev) => ({ ...prev, photoUrl: compressedDataUrl }));
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Live Camera Controls
  const startLiveCamera = async () => {
    setShowLiveCamera(true);
    try {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      mediaStreamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.warn('Cannot access web camera', err);
      alert('Tidak dapat mengakses kamera langsung. Gunakan "Upload Foto".');
      setShowLiveCamera(false);
    }
  };

  const stopLiveCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setShowLiveCamera(false);
  };

  const captureLiveFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setFormData((prev) => ({ ...prev, photoUrl: dataUrl }));
      stopLiveCamera();
    }
  };

  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
    setTimeout(startLiveCamera, 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isNew = !assetToEdit;
    const loc = locations.find((l) => l.id === formData.locationId) || locations[0];
    const targetLocName = manualTargetLocation.trim() || `${loc.terminal} - ${loc.area}`;

    const saved = api.saveAsset({
      ...formData,
      locationDetails: {
        ...loc,
        terminal: targetLocName
      }
    });

    // Automatically record in Transfer history if in Transfer Mode or if PDF Berita Acara uploaded
    if (isTransferMode || formData.beritaAcaraPdfUrl) {
      const isExit = transferType === 'EXTERNAL_EXIT';
      const finalToLoc = isExit 
        ? (manualTargetLocation.trim() || 'Luar Bandara Kualanamu (Mutasi Keluar)') 
        : targetLocName;

      api.createTransfer({
        assetId: saved.id,
        assetCode: saved.assetCode,
        assetName: saved.name,
        fromLocation: selectedExistingAsset ? (selectedExistingAsset.locationDetails?.terminal || 'Terminal Bandara KNO') : 'Terminal Bandara KNO',
        toLocation: finalToLoc,
        fromDepartment: saved.department || 'Airport Operations',
        toDepartment: saved.department || 'Airport Operations',
        requestedBy: saved.responsiblePerson || 'Petugas Asset KNO',
        approvedBy: selectedManagementUser,
        transferDate: new Date().toISOString().split('T')[0],
        status: 'PENDING',
        transferType: transferType,
        notes: formData.notes || `Registrasi Mutasi Aset Bandara KNO - ${isExit ? 'Mutasi Keluar Bandara' : 'Tujuan: ' + finalToLoc}`,
        beritaAcaraPdfUrl: formData.beritaAcaraPdfUrl,
        beritaAcaraFileName: formData.beritaAcaraFileName
      });

      api.addNotification({
        title: isExit ? 'Pengajuan Mutasi Keluar Bandara' : 'Pengajuan Mutasi Aset',
        message: `Pengajuan mutasi aset ${saved.assetCode} (${saved.name}) ${isExit ? 'KELUAR BANDARA KNO' : 'ke ' + finalToLoc} membutuhkan persetujuan Anda (${selectedManagementUser}).`,
        type: 'APPROVAL_PENDING',
        severity: 'WARNING',
        link: '/assets/transfers'
      });

      alert(`Pengajuan mutasi aset telah berhasil disimpan dan dikirim ke ${selectedManagementUser} (Management) untuk persetujuan.`);
    }

    onSaved(saved, isNew);
  };

  const headerTitle = titleOverride || (isTransferMode ? 'Registrasi Mutasi Aset Bandara KNO' : (assetToEdit ? `Edit Data Aset ${assetToEdit.assetCode}` : 'Registrasi Aset Baru Bandara KNO'));

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 my-auto"
            >
              {/* Header */}
              <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-sky-500/20 rounded-xl text-sky-400">
                    {isTransferMode ? <ArrowLeftRight className="w-5 h-5 text-amber-400" /> : <Box className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm tracking-wide">
                      {headerTitle}
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      {isTransferMode ? 'Formulir Pendaftaran & Mutasi Perpindahan Aset Operasional Bandara KNO' : 'Formulir Pendaftaran Aset Terpusat Real-Time Bandara Kualanamu'}
                    </p>
                  </div>
                </div>
                <button onClick={onClose} className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Hidden Inputs */}
              <input
                type="file"
                ref={cameraInputRef}
                onChange={handleFileChange}
                accept="image/*"
                capture="environment"
                className="hidden"
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <input
                type="file"
                ref={pdfInputRef}
                onChange={handlePdfUpload}
                accept="application/pdf,.pdf"
                className="hidden"
              />

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs flex-1 custom-scrollbar">
                
                {/* PHOTO UPLOAD & CAMERA CAPTURE SECTION */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Camera className="w-4 h-4 text-sky-600" />
                      <label className="font-extrabold text-slate-900 text-xs">
                        Foto Fisik Aset Bandara <span className="text-sky-600">(Kamera HP & Upload)</span>
                      </label>
                    </div>
                    {formData.photoUrl && (
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Foto Terpasang
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    {/* Photo Preview Box */}
                    <div className="relative border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-900 h-32 flex items-center justify-center group shadow-xs">
                      {formData.photoUrl ? (
                        <>
                          <img
                            src={formData.photoUrl}
                            alt="Preview Aset"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, photoUrl: '' })}
                            className="absolute top-2 right-2 p-1.5 bg-rose-600/90 hover:bg-rose-600 text-white rounded-lg opacity-90 hover:opacity-100 transition cursor-pointer shadow-md"
                            title="Hapus Foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <div className="text-center p-3 text-slate-400">
                          <ImageIcon className="w-8 h-8 mx-auto mb-1 text-slate-500" />
                          <span className="text-[10px] font-semibold">Belum Ada Foto</span>
                        </div>
                      )}
                    </div>

                    {/* Camera Control Buttons */}
                    <div className="sm:col-span-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={startLiveCamera}
                        className="p-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold flex flex-col items-center justify-center gap-1 shadow-sm transition cursor-pointer"
                      >
                        <Camera className="w-5 h-5 text-sky-200" />
                        <span>Buka Kamera HP Direct</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold flex flex-col items-center justify-center gap-1 shadow-sm transition cursor-pointer"
                      >
                        <Upload className="w-5 h-5 text-slate-300" />
                        <span>Upload Dari Galeri</span>
                      </button>
                    </div>
                  </div>

                  {/* WebCam View Modal */}
                  {showLiveCamera && (
                    <div className="mt-3 p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                      <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={toggleFacingMode}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-bold flex items-center gap-1"
                        >
                          <SwitchCamera className="w-4 h-4" /> Switch Kamera ({facingMode})
                        </button>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={stopLiveCamera}
                            className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg font-bold"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={captureLiveFrame}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-extrabold flex items-center gap-1"
                          >
                            <Camera className="w-4 h-4" /> Ambil Foto
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* BERITA ACARA UPLOAD SECTION (PDF) */}
                <div className="bg-rose-50/70 border border-rose-200 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-rose-600" />
                      <label className="font-extrabold text-slate-900 text-xs">
                        Upload Berita Acara Mutasi / Serah Terima <span className="text-rose-600">(Format PDF)</span>
                      </label>
                    </div>
                    {formData.beritaAcaraPdfUrl && (
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Berita Acara PDF Terlampir
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-rose-200">
                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <div className="p-2 bg-rose-100 text-rose-700 rounded-lg shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <p className="font-extrabold text-slate-900 text-xs truncate">
                          {formData.beritaAcaraFileName || 'Belum Ada File Berita Acara (PDF)'}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Dokumen resmi bukti serah terima / mutasi aset lokasi KNO
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      {formData.beritaAcaraPdfUrl && (
                        <button
                          type="button"
                          onClick={() => setShowPdfViewer(true)}
                          className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold flex items-center gap-1 transition"
                        >
                          <Eye className="w-3.5 h-3.5" /> Lihat PDF
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => pdfInputRef.current?.click()}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold flex items-center gap-1 transition shrink-0"
                      >
                        <Upload className="w-3.5 h-3.5" /> Upload PDF
                      </button>
                      {formData.beritaAcaraPdfUrl && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, beritaAcaraPdfUrl: '', beritaAcaraFileName: '' })}
                          className="p-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg transition"
                          title="Hapus File PDF"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* FORM FIELDS GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Category Selection */}
                  <div className="sm:col-span-1">
                    <label className="block font-bold text-slate-700 mb-1">Kategori Utama <span className="text-rose-500">*</span></label>
                    <select
                      value={formData.category || ''}
                      onChange={(e) => {
                        setFormData({ ...formData, category: e.target.value });
                        setSelectedExistingAssetId('');
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none bg-white font-semibold"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Sub Category */}
                  <div className="sm:col-span-1">
                    <label className="block font-bold text-slate-700 mb-1">Sub Kategori</label>
                    <input
                      type="text"
                      value={formData.subCategory || ''}
                      onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                      placeholder="Contoh: Check-in Conveyor"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                    />
                  </div>

                  {/* EXISTING OPERATIONAL ASSETS LIST SELECTOR IN CATEGORY */}
                  <div className="sm:col-span-2 bg-sky-50/80 p-3.5 rounded-2xl border border-sky-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block font-bold text-sky-950 text-xs flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-sky-600" />
                        <span>Pilih Dari List Nama Aset Operasional Eksisting (Kategori: <strong>{formData.category}</strong>)</span>
                      </label>
                      <span className="text-[10px] bg-sky-200/80 text-sky-900 px-2 py-0.5 rounded-full font-bold">
                        {existingAssetsInCategory.length} Aset Terdaftar
                      </span>
                    </div>

                    <select
                      value={selectedExistingAssetId}
                      onChange={(e) => handleSelectExistingAsset(e.target.value)}
                      className="w-full px-3 py-2 border border-sky-300 rounded-xl bg-white font-semibold text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="">-- Manual Input / Pilih Aset Operasional Eksisting --</option>
                      {existingAssetsInCategory.map(a => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.assetCode}) - Lokasi: {a.locationDetails?.terminal || 'KNO'} - Brand: {a.brand || '-'}
                        </option>
                      ))}
                    </select>

                    {selectedExistingAsset && (
                      <div className="p-2.5 bg-white rounded-xl border border-sky-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-2xs">
                        <div>
                          <p className="font-extrabold text-slate-900">{selectedExistingAsset.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            Kode: {selectedExistingAsset.assetCode} | SN: {selectedExistingAsset.serialNumber || '-'} | Lokasi Asal: {selectedExistingAsset.locationDetails?.terminal}
                          </p>
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                          Aset Eksisting Terpilih
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Tipe Mutasi & Management Approver Selection for Transfer Mode */}
                  {isTransferMode && (
                    <>
                      <div className="sm:col-span-2 space-y-2">
                        <label className="block font-bold text-slate-800 text-xs">
                          Tipe Mutasi Aset <span className="text-rose-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setTransferType('INTERNAL');
                              setManualTargetLocation(locations[0] ? `${locations[0].terminal} - ${locations[0].area}` : 'Terminal Kedatangan 1A');
                            }}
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
                            onClick={() => {
                              setTransferType('EXTERNAL_EXIT');
                              setManualTargetLocation('Luar Bandara Kualanamu (Mutasi Keluar)');
                            }}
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

                      {/* User Management Approval Selector */}
                      <div className="sm:col-span-2 p-3.5 bg-amber-50 rounded-2xl border border-amber-200 space-y-1.5">
                        <label className="block font-extrabold text-amber-950 text-xs flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-amber-600" />
                          <span>Pilih User Management untuk Persetujuan <span className="text-rose-600">*</span></span>
                        </label>
                        <select
                          required
                          value={selectedManagementUser}
                          onChange={(e) => setSelectedManagementUser(e.target.value)}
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
                          * Pengajuan mutasi wajib disetujui oleh user role Management sebelum data mutasi aktif.
                        </p>
                      </div>
                    </>
                  )}

                  {/* MANUAL TARGET LOCATION FOR MUTASI */}
                  <div className="sm:col-span-2 bg-amber-50/80 p-3.5 rounded-2xl border border-amber-200 space-y-2">
                    <label className="block font-extrabold text-amber-950 text-xs flex items-center gap-1.5">
                      <ArrowLeftRight className="w-4 h-4 text-amber-600" />
                      <span>{transferType === 'EXTERNAL_EXIT' ? 'Lokasi Tujuan Mutasi Keluar Bandara' : 'Tujuan Mutasi Aset (Diisi Manual)'} <span className="text-rose-600">*</span></span>
                    </label>

                    <input
                      type="text"
                      required={isTransferMode}
                      value={manualTargetLocation}
                      onChange={(e) => setManualTargetLocation(e.target.value)}
                      placeholder="Ketik lokasi / terminal / area / vendor / instansi tujuan mutasi aset secara manual..."
                      className="w-full px-3.5 py-2.5 border border-amber-300 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-extrabold text-slate-900 bg-white text-xs shadow-2xs"
                    />

                    {transferType === 'INTERNAL' && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-slate-500 font-bold">Preset Lokasi KNO:</span>
                        {locations.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, locationId: l.id });
                              setManualTargetLocation(`${l.terminal} - ${l.area}`);
                            }}
                            className="px-2 py-0.5 bg-white hover:bg-amber-100 text-slate-700 border border-slate-200 rounded-md text-[10px] font-semibold transition cursor-pointer"
                          >
                            {l.terminal}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Aset Operasional <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Contoh: BHS Conveyor Belt Unit #05"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Kode / ID Unik Aset</label>
                    <input
                      type="text"
                      value={formData.assetCode || ''}
                      onChange={(e) => setFormData({ ...formData, assetCode: e.target.value })}
                      placeholder="Otomatis jika dikosongkan (e.g. KNO-BHS-0109)"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Brand / Merk</label>
                    <input
                      type="text"
                      value={formData.brand || ''}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      placeholder="Siemens / OTIS / Bukaka"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Serial Number</label>
                    <input
                      type="text"
                      value={formData.serialNumber || ''}
                      onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                      placeholder="SN-KNO-2026-XXXXX"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Penanggung Jawab Aset</label>
                    <input
                      type="text"
                      value={formData.responsiblePerson || ''}
                      onChange={(e) => setFormData({ ...formData, responsiblePerson: e.target.value })}
                      placeholder="Nama Teknisi / Supervisor"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Harga Pembelian (IDR)</label>
                    <input
                      type="number"
                      value={formData.purchasePrice || 0}
                      onChange={(e) => setFormData({ ...formData, purchasePrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nilai Terbuku Saat Ini (IDR)</label>
                    <input
                      type="number"
                      value={formData.currentValue || 0}
                      onChange={(e) => setFormData({ ...formData, currentValue: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Status Aset</label>
                    <select
                      value={formData.status || 'ACTIVE'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as AssetStatus })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none bg-white font-bold text-emerald-800"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="TRANSFERRED">TRANSFERRED</option>
                      <option value="UNDER MAINTENANCE">UNDER MAINTENANCE</option>
                      <option value="DAMAGED">DAMAGED</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="DISPOSED">DISPOSED</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Kondisi Fisik</label>
                    <select
                      value={formData.condition || 'GOOD'}
                      onChange={(e) => setFormData({ ...formData, condition: e.target.value as AssetCondition })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none bg-white font-bold"
                    >
                      <option value="GOOD">GOOD (Baik)</option>
                      <option value="FAIR">FAIR (Cukup)</option>
                      <option value="POOR">POOR (Kurang)</option>
                      <option value="CRITICAL">CRITICAL (Kritis)</option>
                    </select>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> {isTransferMode ? 'Simpan dan Ajukan' : 'Simpan Aset'}
                  </button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF Viewer Modal for uploaded Berita Acara */}
      <PdfViewerModal
        isOpen={showPdfViewer}
        onClose={() => setShowPdfViewer(false)}
        pdfUrl={formData.beritaAcaraPdfUrl}
        fileName={formData.beritaAcaraFileName || 'Berita_Acara_Mutasi_Aset_KNO.pdf'}
        title={`Berita Acara Mutasi - ${formData.name || 'Aset Bandara KNO'}`}
      />
    </>
  );
};
