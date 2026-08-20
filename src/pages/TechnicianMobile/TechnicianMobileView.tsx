import React, { useState } from 'react';
import { QrCode, Wrench, CheckCircle2, Clock, MapPin, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { QrScannerModal } from '../../components/common/QrScannerModal';
import { BadgeStatus } from '../../components/common/BadgeStatus';

export const TechnicianMobileView: React.FC = () => {
  const [isQrOpen, setIsQrOpen] = useState(false);
  const wos = api.getWorkOrders();

  return (
    <div className="space-y-4 max-w-md mx-auto">
      {/* Mobile Top Header */}
      <div className="bg-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-sky-400 uppercase tracking-widest">
              TECHNICIAN MOBILE PORTAL
            </span>
            <h2 className="text-lg font-black text-white mt-0.5">Mode Lapangan Teknisi KNO</h2>
          </div>
          <button
            onClick={() => setIsQrOpen(true)}
            className="p-3 bg-sky-600 hover:bg-sky-500 text-white rounded-2xl shadow-lg shadow-sky-600/30 flex items-center justify-center transition"
          >
            <QrCode className="w-6 h-6" />
          </button>
        </div>

        <p className="text-xs text-slate-300">
          Pindai QR Code tag pada aset fisik di terminal untuk membuka data teknis dan pemeliharaan langsung.
        </p>
      </div>

      {/* Quick Action Buttons */}
      <button
        onClick={() => setIsQrOpen(true)}
        className="w-full py-4 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-extrabold text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 tracking-wider uppercase transition"
      >
        <QrCode className="w-5 h-5" /> Scan Tag QR Aset Fisik
      </button>

      {/* Assigned Work Orders Mobile List */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="font-extrabold text-slate-900 text-xs tracking-wide flex items-center gap-2">
          <Wrench className="w-4 h-4 text-sky-600" /> Work Order Ditugaskan Hari Ini
        </h3>

        <div className="space-y-3">
          {wos.slice(0, 3).map((w) => (
            <div key={w.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono font-bold text-sky-700 text-[11px]">{w.workOrderNumber}</span>
                  <h4 className="font-bold text-slate-900 text-xs mt-0.5">{w.assetName}</h4>
                </div>
                <BadgeStatus status={w.status} size="sm" />
              </div>

              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {w.location}
              </div>

              <p className="text-slate-700 bg-white p-2 rounded-xl border border-slate-200">
                {w.problemDescription}
              </p>

              <div className="pt-1 flex justify-between items-center text-[11px]">
                <BadgeStatus status={w.slaStatus} size="sm" />
                <span className="font-bold text-sky-600 flex items-center gap-1">
                  Proses <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QR Scanner */}
      {isQrOpen && (
        <QrScannerModal
          isOpen={true}
          onClose={() => setIsQrOpen(false)}
        />
      )}
    </div>
  );
};
