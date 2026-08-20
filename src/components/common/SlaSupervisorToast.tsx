import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Clock, ArrowRight, X, ShieldAlert, Sparkles, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SlaSupervisorToastProps {
  onNavigate: (path: string) => void;
}

export const SlaSupervisorToast: React.FC<SlaSupervisorToastProps> = ({ onNavigate }) => {
  const { slaToastAlert, dismissSlaToast, activeRole } = useAuth();

  if (!slaToastAlert) return null;

  const isOverdue = slaToastAlert.newSlaStatus === 'OVERDUE';
  const { wo } = slaToastAlert;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -30, scale: 0.9 }}
        className="fixed top-20 right-4 sm:right-6 z-50 max-w-md w-full shadow-2xl rounded-3xl overflow-hidden border border-slate-200"
      >
        <div className={`p-5 text-white ${
          isOverdue 
            ? 'bg-gradient-to-r from-rose-700 via-rose-600 to-red-800 border-2 border-rose-400' 
            : 'bg-gradient-to-r from-amber-600 via-amber-500 to-orange-600 border-2 border-amber-300'
        }`}>
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-white/20 backdrop-blur-md rounded-2xl shrink-0">
                {isOverdue ? <ShieldAlert className="w-6 h-6 text-white animate-pulse" /> : <Clock className="w-6 h-6 text-white" />}
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-black/30 border border-white/20">
                  {isOverdue ? 'CRITICAL OVERDUE ALERT' : 'WARNING SLA ALERT'}
                </span>
                <h4 className="text-sm font-black mt-0.5 leading-tight">{slaToastAlert.title}</h4>
              </div>
            </div>

            <button
              onClick={dismissSlaToast}
              className="p-1 hover:bg-white/20 rounded-xl transition text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Details Body */}
          <div className="mt-3.5 bg-black/20 backdrop-blur-xs p-3.5 rounded-2xl text-xs space-y-1.5 border border-white/10 font-medium">
            <div className="flex justify-between items-center text-white/90">
              <span className="font-mono font-extrabold text-amber-200">{wo.workOrderNumber}</span>
              <span className="px-2 py-0.5 rounded bg-white/20 font-bold text-[10px]">{wo.priority} PRIORITY</span>
            </div>
            <p className="font-bold text-white line-clamp-1">{wo.assetName}</p>
            <p className="text-[11px] text-white/80 flex items-center gap-1">
              <span>📍 {wo.location}</span>
            </p>
            <div className="pt-1 border-t border-white/10 flex justify-between items-center text-[10px] text-white/80 font-mono">
              <span>Target Completion: <strong>{wo.targetCompletion}</strong></span>
              <span>Spv: <strong>{wo.supervisorName || 'Maintenance Spv'}</strong></span>
            </div>
          </div>

          {/* Supervisor Notification Banner Footer */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[10px] text-white/90 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>Pemberitahuan Otomatis Supervisor</span>
            </div>

            <button
              onClick={() => {
                dismissSlaToast();
                onNavigate('/work-orders');
              }}
              className="px-3.5 py-1.5 bg-white text-slate-900 hover:bg-slate-100 font-black text-xs rounded-xl flex items-center gap-1.5 shadow-md transition cursor-pointer shrink-0"
            >
              <span>Lihat Work Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
