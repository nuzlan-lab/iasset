import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Lock, ArrowLeft, ShieldX, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface AdminAccessDeniedProps {
  activeRole: UserRole;
  onNavigate: (path: string) => void;
}

export const AdminAccessDenied: React.FC<AdminAccessDeniedProps> = ({ activeRole, onNavigate }) => {
  const { currentUser, switchRole } = useAuth();
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // Log unauthorized attempt to audit trail
    api.addAuditLog(
      activeRole,
      'ACCESS_DENIED',
      'Administration',
      `sec-denied-${Date.now()}`,
      `Percobaan Akses Halaman Administrator Ditolak`,
      `User ${currentUser?.name || activeRole} (${activeRole}) mencoba mengakses modul Administrator tanpa otentikasi Super Admin`,
      `Status: DITOLAK (Membutuhkan Password Super Admin)`,
      currentUser?.name || activeRole
    );
  }, [activeRole, currentUser]);

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Accept standard super admin passcodes (admin123, superadmin, admin, kno2026)
    const validPasscodes = ['admin123', 'superadmin', 'admin', 'kno2026'];
    if (validPasscodes.includes(password.trim().toLowerCase())) {
      setSuccessMsg('Otentikasi Super Admin Berhasil! Mengalihkan...');
      setTimeout(() => {
        switchRole('SUPER ADMIN');
      }, 700);
    } else {
      setErrorMsg('Password Super Admin salah. Silakan coba lagi.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="max-w-md w-full bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl relative overflow-hidden text-center text-slate-100"
      >
        {/* Top Decorative Alert Stripe */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-rose-600 via-amber-500 to-rose-600" />

        {/* Lock Shield Badge */}
        <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-rose-950/60 border border-rose-800/60 flex items-center justify-center text-rose-400 mb-5 shadow-inner relative">
          <ShieldX className="w-8 h-8 sm:w-10 sm:h-10 text-rose-500 animate-pulse" />
          <div className="absolute -bottom-1 -right-1 bg-rose-600 text-white p-1 rounded-full border-2 border-slate-900 shadow-xs">
            <Lock className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Heading */}
        <h2 className="text-lg sm:text-xl font-black text-rose-400 uppercase tracking-tight leading-snug mb-3">
          DIBUTUHKAN PASSWORD SUPER ADMIN UNTUK AKSES HALAMAN ADMINISTRATOR
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
          Halaman Administrasi Sistem dilindungi secara terbatas. Masukkan password otorisasi Super Admin atau kembalikan ke dashboard.
        </p>

        {/* Role Alert Pill */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 mb-5 flex items-center justify-between text-xs">
          <div className="text-left">
            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Akses Role Saat Ini</p>
            <p className="font-bold text-slate-100 flex items-center gap-1.5 mt-0.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>{activeRole}</span>
            </p>
          </div>
          <span className="px-2.5 py-1 bg-rose-950/80 text-rose-300 border border-rose-800/60 text-[10px] font-extrabold rounded-lg uppercase tracking-wider">
            Akses Dibatasi
          </span>
        </div>

        {/* Password Entry Form */}
        <form onSubmit={handleVerifyPassword} className="space-y-3 mb-5 text-left">
          <div>
            <label className="block text-[11px] font-bold text-slate-200 mb-1">
              Password Super Admin:
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password super admin..."
              className="w-full px-3.5 py-2.5 text-xs bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-xl outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 font-medium"
            />
          </div>

          {errorMsg && (
            <div className="p-2.5 bg-rose-950/80 border border-rose-800 text-rose-200 text-xs rounded-xl flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-2.5 bg-emerald-950/80 border border-emerald-800 text-emerald-200 text-xs rounded-xl flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
          >
            Verifikasi & Buka Akses
          </button>
        </form>

        {/* Primary Redirect Action Button */}
        <button
          type="button"
          onClick={() => onNavigate('/dashboard/executive')}
          className="w-full py-3 px-5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl border border-slate-700 shadow-md transition flex items-center justify-center gap-2 group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-slate-300" />
          <span>Kembali ke Dashboard Utama</span>
        </button>
      </motion.div>
    </div>
  );
};

