import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, FileText, Download, ExternalLink } from 'lucide-react';

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl?: string | null;
  fileName?: string;
  title?: string;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  isOpen,
  onClose,
  pdfUrl,
  fileName = 'Berita_Acara_Mutasi_Aset.pdf',
  title = 'Dokumen Berita Acara Mutasi Aset (PDF)'
}) => {
  if (!isOpen || !pdfUrl) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-3 sm:p-5"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        >
          {/* Header */}
          <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-500/20 rounded-xl text-rose-400">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm tracking-wide">{title}</h3>
                <p className="text-[11px] text-slate-300 font-mono">{fileName}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={pdfUrl}
                download={fileName}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Download / Buka Tab Baru
              </a>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* PDF Frame */}
          <div className="p-4 flex-1 bg-slate-100 overflow-hidden flex flex-col">
            <div className="w-full flex-1 rounded-2xl bg-white border border-slate-300 shadow-inner overflow-hidden relative">
              <iframe
                src={pdfUrl}
                title={fileName}
                className="w-full h-full min-h-[60vh]"
              />
            </div>
            
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500 px-2">
              <span>Bandara Internasional Kualanamu (KNO) - Dokumentasi Mutasi Resmi</span>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sky-600 hover:underline flex items-center gap-1 font-semibold"
              >
                Buka Dokumen Asli <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
