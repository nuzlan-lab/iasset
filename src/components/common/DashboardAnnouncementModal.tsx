import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Megaphone, CheckCircle, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface DashboardAnnouncementModalProps {
  currentPath: string;
  forceShow?: boolean;
  onCloseForce?: () => void;
}

export const DashboardAnnouncementModal: React.FC<DashboardAnnouncementModalProps> = ({
  currentPath,
  forceShow,
  onCloseForce
}) => {
  const { settings } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [hasShownInSession, setHasShownInSession] = useState(false);

  // Trigger popup after delay on dashboard pages
  useEffect(() => {
    if (forceShow) {
      setIsOpen(true);
      return;
    }

    const isDashboardPath = currentPath.startsWith('/dashboard');
    const isEnabled = settings.popupEnabled ?? true;

    if (isDashboardPath && isEnabled && !hasShownInSession) {
      const delayMs = (settings.popupDisplayDelaySec || 3) * 1000;
      const timer = setTimeout(() => {
        setIsOpen(true);
        setHasShownInSession(true);
      }, delayMs);

      return () => clearTimeout(timer);
    }
  }, [currentPath, settings.popupEnabled, settings.popupDisplayDelaySec, hasShownInSession, forceShow]);

  const handleClose = () => {
    setIsOpen(false);
    if (onCloseForce) {
      onCloseForce();
    }
  };

  if (!isOpen) return null;

  const title = settings.popupTitle || 'Pengumuman Operasional Bandara';
  const message = settings.popupMessage || 'Selamat datang di Sistem Manajemen Aset Kualanamu (IASSET KNO).';
  const imageUrl = settings.popupImageUrl;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        
        {/* Backdrop Blur Effect */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-slate-950/65 backdrop-blur-md transition-all duration-300"
        />

        {/* Modal Card Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Top Banner Image (if available) */}
          {imageUrl && (
            <div className="relative w-full h-48 sm:h-56 bg-slate-900 overflow-hidden shrink-0">
              <img
                src={imageUrl}
                alt="Pengumuman Banner"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              
              {/* Badge Tag on Image */}
              <div className="absolute top-4 left-4 bg-sky-600/90 backdrop-blur-md text-white text-[11px] font-extrabold px-3 py-1 rounded-full border border-sky-400/40 flex items-center gap-1.5 shadow-md">
                <Megaphone className="w-3.5 h-3.5 text-amber-300" />
                <span>PENGUMUMAN RESMI</span>
              </div>
            </div>
          )}

          {/* Close Floating Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 z-20 p-2 bg-slate-900/60 hover:bg-slate-900 text-white rounded-full backdrop-blur-md transition shadow-md cursor-pointer"
            title="Tutup Pengumuman"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Modal Header & Text Content */}
          <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
            
            {!imageUrl && (
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
                  <Megaphone className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-sky-600 tracking-wider">
                    Pengumuman Sistem
                  </span>
                  <h3 className="font-black text-slate-900 text-base leading-tight">
                    {title}
                  </h3>
                </div>
              </div>
            )}

            {imageUrl && (
              <div>
                <h3 className="font-black text-slate-900 text-lg leading-tight">
                  {title}
                </h3>
              </div>
            )}

            {/* Message Description */}
            <div className="text-xs text-slate-600 leading-relaxed whitespace-pre-line font-medium space-y-2">
              {message}
            </div>

            {/* Footer Information Badge */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center gap-2 text-[11px] text-slate-500 font-semibold">
              <Info className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Dikeluarkan oleh Management Operational Kualanamu International Airport (KNO)</span>
            </div>

          </div>

          {/* Modal Footer Action */}
          <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex justify-end shrink-0">
            <button
              onClick={handleClose}
              className="w-full sm:w-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Saya Mengerti & Tutup</span>
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
