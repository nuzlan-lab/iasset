import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  QrCode, Printer, Download, ExternalLink, X, 
  CheckCircle2, Building2, MapPin, Tag, ShieldCheck, Sparkles 
} from 'lucide-react';
import { Asset } from '../../types';
import { QrGeneratorService } from '../../services/qrGenerator';

interface PrintableQrLabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
  autoOpenNotice?: boolean;
}

export const PrintableQrLabelModal: React.FC<PrintableQrLabelModalProps> = ({
  isOpen,
  onClose,
  asset,
  autoOpenNotice = false
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [assetUrl, setAssetUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (asset && isOpen) {
      setIsLoading(true);
      const url = QrGeneratorService.getAssetDetailsUrl(asset);
      setAssetUrl(url);

      QrGeneratorService.generateQrDataUrl(url, {
        width: 350,
        margin: 2
      })
        .then(dataUrl => {
          setQrDataUrl(dataUrl);
          setIsLoading(false);
        })
        .catch(err => {
          console.error('Error generating QR:', err);
          setIsLoading(false);
        });
    }
  }, [asset, isOpen]);

  if (!isOpen || !asset) return null;

  const handlePrint = () => {
    if (!qrDataUrl) return;
    const htmlContent = QrGeneratorService.generatePrintableHtml(asset, qrDataUrl);
    const printWindow = window.open('', '_blank', 'width=600,height=500');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    }
  };

  const handleDownloadImage = () => {
    if (!qrDataUrl) return;
    QrGeneratorService.downloadQrImage(qrDataUrl, asset.assetCode);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(assetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200"
          >
            {/* Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight">Label QR Code Aset Unik</h3>
                  <p className="text-[11px] text-slate-300">Label Resmi Bandara Kualanamu (KNO)</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-5">
              
              {autoOpenNotice && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl flex items-start gap-3"
                >
                  <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs text-emerald-900">Registrasi Aset Berhasil!</h4>
                    <p className="text-[11px] text-emerald-700 mt-0.5 leading-snug">
                      Sistem telah berhasil menerbitkan label QR Code unik berlisensi resmi untuk aset ini. Anda dapat mencetaknya sekarang.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Physical Tag Preview Frame */}
              <div className="bg-gradient-to-b from-slate-50 to-white border-2 border-slate-300 rounded-2xl p-5 shadow-xs relative overflow-hidden group">
                
                {/* Branding Header Bar */}
                <div className="border-b-2 border-sky-600 pb-2 flex items-center justify-between">
                  <div>
                    <h4 className="font-black text-[11px] text-slate-900 tracking-wider uppercase">
                      IASSET BANDARA KUALANAMU
                    </h4>
                    <p className="text-[9px] font-bold text-slate-500">PT IAS SUPPORT INDONESIA</p>
                  </div>
                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 bg-sky-100 text-sky-800 rounded">
                    {asset.criticality || 'OFFICIAL'}
                  </span>
                </div>

                {/* QR Code and Meta Details */}
                <div className="flex items-center gap-4 my-4">
                  <div className="w-32 h-32 bg-white border border-slate-200 p-1.5 rounded-xl shadow-xs shrink-0 flex items-center justify-center">
                    {isLoading ? (
                      <div className="w-8 h-8 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <img src={qrDataUrl} alt={`QR Code ${asset.assetCode}`} className="w-full h-full object-contain" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5 text-left">
                    <span className="inline-block px-2 py-0.5 bg-slate-900 text-white font-mono font-extrabold text-[11px] rounded tracking-wide">
                      {asset.assetCode}
                    </span>
                    <h5 className="font-extrabold text-slate-900 text-xs leading-snug break-words">
                      {asset.name}
                    </h5>
                    <div className="text-[10px] text-slate-600 space-y-0.5 font-medium">
                      <p className="truncate"><strong className="text-slate-800">Kategori:</strong> {asset.category}</p>
                      <p className="truncate"><strong className="text-slate-800">Terminal:</strong> {asset.locationDetails?.terminal || 'Terminal Area'}</p>
                      <p className="truncate"><strong className="text-slate-800">SN:</strong> {asset.serialNumber || '-'}</p>
                    </div>
                  </div>
                </div>

                {/* Tag Footer Scan Note */}
                <div className="border-t border-dashed border-slate-300 pt-2 text-center">
                  <p className="text-[9px] font-extrabold text-slate-600 uppercase tracking-wider">
                    SCAN UNTUK MENAMPILKAN DETAIL LIFECYCLE ASET
                  </p>
                </div>
              </div>

              {/* Direct Deep Link Link Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Link Langsung Detail Aset</p>
                  <p className="text-xs font-mono font-medium text-slate-700 truncate mt-0.5">{assetUrl}</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-[10px] rounded-lg shadow-2xs transition shrink-0"
                >
                  {copied ? 'Tersalin!' : 'Salin Link'}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="py-3 px-4 bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Label QR</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Gambar QR</span>
                </button>
              </div>

              {/* Navigation button to test link directly */}
              <div className="text-center pt-1">
                <a
                  href={assetUrl}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Buka Langsung Halaman Detail Aset Ini
                </a>
              </div>

            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
