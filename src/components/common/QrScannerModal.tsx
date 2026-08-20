import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QrCode, Camera, Upload, X, Search, CheckCircle, ExternalLink, Printer, SwitchCamera, AlertCircle, Zap, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { Asset } from '../../types';
import QRCode from 'qrcode';
import jsQR from 'jsqr';

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssetFound?: (asset: Asset) => void;
  assetToDisplay?: Asset | null;
}

export const QrScannerModal: React.FC<QrModalProps> = ({
  isOpen,
  onClose,
  onAssetFound,
  assetToDisplay
}) => {
  const [activeTab, setActiveTab] = useState<'scan' | 'generate'>(assetToDisplay ? 'generate' : 'scan');
  const [manualCode, setManualCode] = useState('');
  const [scannedAsset, setScannedAsset] = useState<Asset | null>(assetToDisplay || null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [scanMessage, setScanMessage] = useState<string>('');

  // Camera Live Scanning States
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isScanningActive, setIsScanningActive] = useState<boolean>(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (assetToDisplay) {
      setScannedAsset(assetToDisplay);
      setActiveTab('generate');
      generateQrImage(assetToDisplay.qrCode || assetToDisplay.assetCode);
    }
  }, [assetToDisplay]);

  // Handle Camera Lifecycle
  useEffect(() => {
    if (isOpen && activeTab === 'scan' && isScanningActive) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab, facingMode, isScanningActive]);

  const generateQrImage = async (code: string) => {
    try {
      const url = await QRCode.toDataURL(code, {
        width: 280,
        margin: 2,
        color: {
          dark: '#0A192F',
          light: '#FFFFFF'
        }
      });
      setQrDataUrl(url);
    } catch (err) {
      console.error('Failed generating QR code', err);
    }
  };

  // Start Device Camera
  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(false);

    // Stop existing stream if any
    stopCamera();

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Kamera tidak didukung oleh peramban ini.');
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      mediaStreamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS Safari
        await videoRef.current.play();
        setCameraActive(true);
        requestAnimationFrame(scanVideoFrame);
      }
    } catch (err: any) {
      console.warn('Camera access warning or denial:', err);
      setCameraActive(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Izin akses kamera ditolak. Silakan berikan izin kamera pada browser atau gunakan tombol "Ambil Foto QR".');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('Perangkat kamera tidak ditemukan pada HP/Komputer Anda.');
      } else {
        setCameraError('Gagal menghubungkan ke kamera HP. Gunakan fitur upload/kamera native.');
      }
    }
  };

  // Stop Device Camera Tracks
  const stopCamera = () => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  };

  // Real-time Canvas Frame Processing via jsQR
  const scanVideoFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert'
        });

        if (code && code.data) {
          processQrCodeResult(code.data);
          return; // Stop scanning loop on match
        }
      }
    }

    animFrameIdRef.current = requestAnimationFrame(scanVideoFrame);
  };

  // Process Found QR Code
  const processQrCodeResult = (rawCode: string) => {
    const cleanCode = rawCode.trim();
    // Search asset by assetCode, qrCode, or serialNumber
    const found = api.getAssets().find(
      (a) => a.assetCode === cleanCode || a.qrCode === cleanCode || a.serialNumber === cleanCode || a.id === cleanCode
    ) || api.getAssetById(cleanCode);

    if (found) {
      setScannedAsset(found);
      setScanMessage(`Scan Kamera Berhasil! Aset "${found.name}" ditemukan.`);
      generateQrImage(found.qrCode || found.assetCode);
      if (onAssetFound) onAssetFound(found);
      setIsScanningActive(false); // Pause live stream when found
      stopCamera();
    } else {
      setScanMessage(`QR Terbaca ("${cleanCode}"), tetapi kode aset tidak terdaftar di database KNO.`);
      setScannedAsset(null);
    }
  };

  // Handle Native Mobile Camera Capture (file input with capture="environment")
  const handleNativeCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            processQrCodeResult(code.data);
          } else {
            setScanMessage('Tidak dapat mengidentifikasi QR Code pada foto yang diambil. Coba lagi dengan pencahayaan terang.');
          }
        }
      };
      img.src = evt.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Switch Camera Front / Back
  const toggleCameraFacingMode = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;

    const found = api.getAssetById(manualCode.trim()) || api.getAssets().find(
      (a) => a.assetCode.toLowerCase() === manualCode.trim().toLowerCase() || a.qrCode === manualCode.trim()
    );

    if (found) {
      setScannedAsset(found);
      setScanMessage('Aset ditemukan!');
      generateQrImage(found.qrCode || found.assetCode);
      if (onAssetFound) onAssetFound(found);
      setIsScanningActive(false);
      stopCamera();
    } else {
      setScanMessage(`Aset dengan kode "${manualCode}" tidak ditemukan di database Bandara KNO.`);
      setScannedAsset(null);
    }
  };

  const handleSimulateScan = (presetAssetCode: string) => {
    const found = api.getAssetById(presetAssetCode);
    if (found) {
      setScannedAsset(found);
      setScanMessage('Scan Simulasi Berhasil!');
      generateQrImage(found.qrCode || found.assetCode);
      if (onAssetFound) onAssetFound(found);
      setIsScanningActive(false);
      stopCamera();
    }
  };

  const handleResetScan = () => {
    setScannedAsset(null);
    setScanMessage('');
    setIsScanningActive(true);
    startCamera();
  };

  const handlePrintQr = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4 overflow-y-auto"
        >
          {/* Hidden Canvas for Frame Processing */}
          <canvas ref={canvasRef} className="hidden" />

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-auto"
          >
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-sky-500/20 rounded-xl text-sky-400">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base tracking-wide">Scan QR Code Kamera HP</h3>
                  <p className="text-xs text-slate-300">Bandara Internasional Kualanamu (KNO)</p>
                </div>
              </div>
              <button
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="flex border-b border-slate-200 bg-slate-50">
              <button
                onClick={() => setActiveTab('scan')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
                  activeTab === 'scan' ? 'border-sky-600 text-sky-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Camera className="w-4 h-4" /> Kamera HP / Scan QR
              </button>
              <button
                onClick={() => setActiveTab('generate')}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
                  activeTab === 'generate' ? 'border-sky-600 text-sky-700 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <QrCode className="w-4 h-4" /> Cetak Tag QR Aset
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-5">
              {activeTab === 'scan' ? (
                <div className="space-y-4">
                  
                  {/* LIVE CAMERA VIEWPORT */}
                  <div className="relative border-2 border-dashed border-sky-500/80 rounded-2xl bg-slate-950 text-center text-white overflow-hidden shadow-2xl min-h-[260px] flex flex-col items-center justify-center">
                    
                    {/* Live Video Element */}
                    <video
                      ref={videoRef}
                      className={`w-full h-64 object-cover ${cameraActive ? 'block' : 'hidden'}`}
                      muted
                      playsInline
                    />

                    {/* Camera Active Viewport Overlay */}
                    {cameraActive && (
                      <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-4">
                        
                        {/* Top Badge */}
                        <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold text-sky-400 border border-sky-500/30 flex items-center gap-1.5 shadow-md">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                          <span>Kamera HP Aktif - Arahkan ke QR Code</span>
                        </div>

                        {/* Scanner Viewfinder Target Box */}
                        <div className="relative w-48 h-48 border-2 border-sky-400 rounded-2xl shadow-[0_0_20px_rgba(56,189,248,0.4)] overflow-hidden">
                          {/* Animated Scan Laser Line */}
                          <div className="w-full h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-lg animate-[pulse_1.5s_infinite]" />
                          
                          {/* Corner Markers */}
                          <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-sky-400 rounded-tl" />
                          <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-sky-400 rounded-tr" />
                          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-sky-400 rounded-bl" />
                          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-sky-400 rounded-br" />
                        </div>

                        {/* Bottom Instruction */}
                        <p className="text-[10px] text-slate-300 font-semibold bg-slate-900/80 px-2.5 py-1 rounded-md backdrop-blur-xs">
                          Posisikan QR Code di dalam kotak biru
                        </p>
                      </div>
                    )}

                    {/* Camera Controls Overlay (Top Right) */}
                    {cameraActive && (
                      <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
                        <button
                          type="button"
                          onClick={toggleCameraFacingMode}
                          className="p-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full backdrop-blur-md border border-slate-700 shadow-md transition cursor-pointer"
                          title="Ganti Kamera Depan/Belakang"
                        >
                          <SwitchCamera className="w-4 h-4 text-sky-400" />
                        </button>
                      </div>
                    )}

                    {/* Camera Off / Loading / Error State */}
                    {!cameraActive && (
                      <div className="p-6 text-center space-y-3 my-auto">
                        {cameraError ? (
                          <div className="space-y-2">
                            <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
                            <p className="text-xs text-slate-200 font-semibold">{cameraError}</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <Camera className="w-10 h-10 text-sky-400 animate-bounce mx-auto" />
                            <p className="text-xs font-bold text-slate-200">Menghubungkan ke Kamera HP...</p>
                            <p className="text-[11px] text-slate-400">Izinkan akses kamera di browser smartphone Anda</p>
                          </div>
                        )}

                        {/* Native Camera Capture Button Option */}
                        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                          >
                            <Camera className="w-4 h-4" /> Buka Kamera HP Direct / Foto
                          </button>
                          
                          <button
                            type="button"
                            onClick={startCamera}
                            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer w-full sm:w-auto"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-sky-400" /> Coba Kamera Lagi
                          </button>

                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleNativeCameraCapture}
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                          />
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Manual Code Search & Quick Presets */}
                  <div className="space-y-3">
                    <form onSubmit={handleManualSearch} className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                        <input
                          type="text"
                          value={manualCode}
                          onChange={(e) => setManualCode(e.target.value)}
                          placeholder="Atau ketik Manual Asset Code (misal: KNO-BHS-0001)..."
                          className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none font-medium"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
                      >
                        Cari
                      </button>
                    </form>

                    {/* Quick Simulation Presets */}
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left">
                      <p className="text-[10px] text-slate-500 uppercase font-black mb-1.5 tracking-wider">
                        Simulasi Quick Scan Aset KNO:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSimulateScan('KNO-BHS-0001')}
                          className="px-2.5 py-1 text-[11px] bg-white border border-slate-200 hover:bg-sky-600 hover:text-white text-sky-700 rounded-lg font-mono font-bold transition shadow-2xs"
                        >
                          BHS Conveyor #01
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSimulateScan('KNO-PBB-0004')}
                          className="px-2.5 py-1 text-[11px] bg-white border border-slate-200 hover:bg-sky-600 hover:text-white text-sky-700 rounded-lg font-mono font-bold transition shadow-2xs"
                        >
                          PBB Garbarata Bay 05
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSimulateScan('KNO-AGL-0007')}
                          className="px-2.5 py-1 text-[11px] bg-white border border-slate-200 hover:bg-sky-600 hover:text-white text-sky-700 rounded-lg font-mono font-bold transition shadow-2xs"
                        >
                          Runway Light #07
                        </button>
                      </div>
                    </div>
                  </div>

                  {scanMessage && (
                    <div className={`p-3 rounded-xl border text-xs font-semibold text-center ${scannedAsset ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
                      {scanMessage}
                    </div>
                  )}

                  {/* Scanned Asset Preview Result */}
                  {scannedAsset && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-sky-50/90 border border-sky-200 rounded-2xl p-4 space-y-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-mono bg-sky-200 text-sky-900 px-2 py-0.5 rounded font-bold">
                            {scannedAsset.assetCode}
                          </span>
                          <h4 className="font-extrabold text-slate-900 text-sm mt-1">{scannedAsset.name}</h4>
                          <p className="text-xs text-slate-600">{scannedAsset.category} • {scannedAsset.locationDetails.terminal}</p>
                        </div>
                        <span className="px-2 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded uppercase">
                          {scannedAsset.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-white p-2.5 rounded-xl border border-sky-100">
                        <div>
                          <span className="text-slate-400 text-[10px]">Lokasi Spesifik:</span>
                          <p className="font-bold text-slate-800 truncate">{scannedAsset.locationDetails.equipmentLocation || scannedAsset.locationDetails.area}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px]">Penanggung Jawab:</span>
                          <p className="font-bold text-slate-800">{scannedAsset.responsiblePerson}</p>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-1">
                        {onAssetFound ? (
                          <button
                            type="button"
                            onClick={() => {
                              onAssetFound(scannedAsset);
                              stopCamera();
                              onClose();
                            }}
                            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl text-center flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                          >
                            <CheckCircle className="w-4 h-4 text-white" /> Hubungkan Aset Ini & Isi Form WO
                          </button>
                        ) : (
                          <a
                            href={`#/assets/${scannedAsset.id}`}
                            onClick={() => {
                              stopCamera();
                              onClose();
                            }}
                            className="flex-1 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5 transition shadow-sm"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Detail Lifecycle Aset
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={handleResetScan}
                          className="px-3 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition cursor-pointer"
                        >
                          Scan Lagi
                        </button>
                      </div>
                    </motion.div>
                  )}

                </div>
              ) : (
                <div className="text-center space-y-4">
                  {scannedAsset ? (
                    <div className="border border-slate-200 rounded-2xl p-6 bg-white shadow-xs space-y-4 print:border-2">
                      <div className="border-b border-slate-100 pb-3">
                        <h4 className="font-extrabold text-slate-900 text-sm tracking-wide uppercase">
                          IASS KUALANAMU ASSET TAG
                        </h4>
                        <p className="text-[10px] text-slate-500 font-semibold">Bandara Internasional Kualanamu (KNO)</p>
                      </div>

                      {qrDataUrl && (
                        <img src={qrDataUrl} alt="QR Code Tag" className="mx-auto w-48 h-48 border border-slate-100 p-2 rounded-xl" />
                      )}

                      <div>
                        <span className="text-xs font-mono font-bold bg-slate-100 px-3 py-1 rounded-lg text-slate-800 border border-slate-300">
                          {scannedAsset.assetCode}
                        </span>
                        <h5 className="font-bold text-slate-900 text-xs mt-2">{scannedAsset.name}</h5>
                        <p className="text-[11px] text-slate-500">{scannedAsset.category} | {scannedAsset.locationDetails.zone}</p>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={handlePrintQr}
                          className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 shadow-sm transition"
                        >
                          <Printer className="w-4 h-4" /> Cetak Tag Label QR
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-slate-400">
                      <QrCode className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-xs font-medium">Pilih aset dari daftar atau gunakan menu scan untuk mencetak tag QR.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
