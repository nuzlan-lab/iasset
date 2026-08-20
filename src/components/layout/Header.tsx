import React, { useState, useEffect } from 'react';
import { 
  Search, Bell, User as UserIcon, QrCode, LogOut, 
  Menu, Shield, ChevronDown, Check, Sparkles, X, ExternalLink, Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { QrScannerModal } from '../common/QrScannerModal';
import { getWIBTimeString } from '../../utils/dateUtils';

interface HeaderProps {
  onToggleMobileMenu: () => void;
  onNavigate: (path: string) => void;
  isScrolled?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onToggleMobileMenu, 
  onNavigate, 
  isScrolled = false 
}) => {
  const { 
    currentUser, activeRole, switchRole, logout, 
    notifications, unreadCount, markNotificationRead,
    globalSearchQuery, setGlobalSearchQuery 
  } = useAuth();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [deviceTime, setDeviceTime] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      setDeviceTime(getWIBTimeString(false));
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const roles: UserRole[] = [
    'SUPER ADMIN',
    'ASSET ADMIN',
    'OPERATION',
    'MAINTENANCE / TEKNISI',
    'QC / INSPECTOR',
    'SUPERVISOR',
    'MANAGEMENT'
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearchQuery.trim()) {
      onNavigate(`/assets?search=${encodeURIComponent(globalSearchQuery.trim())}`);
    }
  };

  return (
    <>
      <header className={`h-16 sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between transition-all duration-300 ${
        isScrolled
          ? 'bg-white/60 backdrop-blur-xl border-b border-slate-200/80 shadow-md ring-1 ring-slate-900/5'
          : 'bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-xs'
      }`}>
        
        {/* Left: Mobile Menu Toggle & Search Bar */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-md">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg lg:hidden transition"
            title="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              placeholder="Global search asset ID, location, QR..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100/80 border border-slate-200/80 text-slate-800 placeholder-slate-400 text-xs rounded-lg outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </form>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          
          {/* Quick QR Scanner Shortcut */}
          <button
            type="button"
            onClick={() => setIsQrModalOpen(true)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-xs transition"
            title="Scan QR Code Asset"
          >
            <QrCode className="w-4 h-4" />
            <span className="hidden md:inline">Scan QR</span>
          </button>

          {/* Role Switcher Widget */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-2 transition"
            >
              <Shield className="w-3.5 h-3.5 text-orange-500" />
              <span className="hidden sm:inline font-bold text-slate-800">{activeRole}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-orange-500" /> Simulasi Role Pengguna
                  </p>
                  <p className="text-[11px] text-slate-500">Pilih role untuk menguji hak akses modul:</p>
                </div>
                <div className="py-1 space-y-0.5">
                  {roles.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        switchRole(r);
                        setIsRoleDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-between transition ${
                        activeRole === r ? 'bg-blue-50 text-blue-600 font-bold border border-blue-100' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{r}</span>
                      {activeRole === r && <Check className="w-3.5 h-3.5 text-blue-600" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg relative transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 border-2 border-white rounded-full"></span>
              )}
            </button>

            {/* Notification Popover */}
            {isNotificationOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-blue-600" /> Notifikasi Sistem KNO
                  </h4>
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-bold">
                    {unreadCount} Belum Dibaca
                  </span>
                </div>

                <div className="mt-2 space-y-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">Tidak ada notifikasi baru.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.link) {
                            onNavigate(n.link);
                            setIsNotificationOpen(false);
                          }
                        }}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                          n.read ? 'bg-slate-50/50 border-slate-100 text-slate-500' : 'bg-blue-50/40 border-blue-100 text-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-bold text-xs text-blue-600">{n.title}</h5>
                          <span className="text-[9px] text-slate-400 shrink-0">{n.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>

          {/* Time & Location Tags */}
          <div className="hidden sm:flex items-center gap-2">
            <span 
              className="text-[10px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200/80 flex items-center gap-1.5 shadow-2xs"
              title="Waktu Perangkat Laptop/HP Pengguna"
            >
              <Clock className="w-3 h-3 text-sky-600 shrink-0" />
              <span>{deviceTime || '00:00'}</span>
            </span>
            <span className="text-xs font-semibold text-slate-600">Kc.KNO</span>
          </div>

          {/* User Profile Avatar Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 p-1 hover:bg-slate-100 rounded-lg transition"
            >
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-xs"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                  {currentUser?.name ? currentUser.name.charAt(0) : 'A'}
                </div>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl p-2 z-50">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="font-bold text-xs text-slate-900 truncate">{currentUser?.name || 'Adit Pratama'}</p>
                  <p className="text-[10px] text-slate-500 truncate">{currentUser?.email || 'admin@kualanamu.co.id'}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-blue-50 text-blue-600 border border-blue-100 text-[9px] font-extrabold rounded uppercase">
                    {activeRole}
                  </span>
                </div>

                <div className="py-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('/profile');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-2 transition"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-sky-600" /> Profil Saya
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-2 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Logout Sistem
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* QR Code Modal */}
      <QrScannerModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />
    </>
  );
};
