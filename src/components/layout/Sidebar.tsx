import React, { useState } from 'react';
import { 
  LayoutDashboard, Box, Wrench, ShieldCheck, Package, 
  Users, ShieldAlert, FileText, Settings, MapPin, ChevronDown, 
  ChevronRight, ChevronLeft, Plane, QrCode, ClipboardList, Layers, ArrowLeftRight, 
  CheckCircle2, RefreshCw, Smartphone, Lock, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  onNavigate,
  isOpenMobile = false,
  onCloseMobile = () => {},
}) => {
  const { activeRole, settings, canAccessModule, currentUser } = useAuth();
  
  // Collapsible Submenus State
  const [openGroups, setOpenGroups] = useState<{ [key: string]: boolean }>({
    dashboard: true,
    assets: true,
    maintenance: true,
    inspection: false,
    inventory: false,
    admin: false
  });

  const toggleGroup = (group: string) => {
    setOpenGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const navClass = (path: string) => {
    const isActive = currentPath === path;
    return `w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold transition-all duration-200 ease-out transform active:scale-98 ${
      isActive 
        ? 'bg-blue-600/25 border-l-4 border-blue-500 text-white rounded-r-lg font-bold shadow-xs translate-x-0.5' 
        : 'text-slate-400 hover:text-white hover:bg-slate-800/80 hover:translate-x-1 rounded-lg cursor-pointer'
    }`;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-72 bg-[#0F172A] border-r border-slate-800/80 text-white flex flex-col shadow-xl transition-all duration-300 ease-in-out ${
        isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Brand Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 overflow-hidden min-w-0 flex-1">
            {settings.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt="Logo" 
                className="h-12 max-w-[56px] object-contain shrink-0 drop-shadow-md" 
              />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-tr from-sky-500 via-blue-600 to-amber-500 rounded-xl flex items-center justify-center font-black text-white text-lg shadow-md shrink-0">
                IA
              </div>
            )}
            <div className="min-w-0 flex-1 pr-1">
              <h1 className="font-bold text-xs tracking-tight text-white leading-snug break-words">
                {settings.appName || 'IASSET BANDARA KUALANAMU'}
              </h1>
              <p className="text-[9px] text-sky-400 uppercase tracking-wider font-bold mt-0.5">
                {settings.appCode ? `${settings.appCode} SYSTEM` : 'KUALANAMU SYSTEM'}
              </p>
            </div>
          </div>

          {/* Close Mobile Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition shrink-0 lg:hidden flex items-center justify-center"
            title="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Link List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
          
          {/* DASHBOARD GROUP */}
          <div>
            <button
              onClick={() => toggleGroup('dashboard')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest hover:text-white"
            >
              <span className="flex items-center gap-2">
                <LayoutDashboard className="w-3.5 h-3.5 text-blue-400" /> DASHBOARD
              </span>
              {openGroups.dashboard ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openGroups.dashboard && (
              <div className="mt-1 space-y-1 pl-1">
                <button onClick={() => { onNavigate('/dashboard/executive'); onCloseMobile(); }} className={navClass('/dashboard/executive')}>
                  Dashboard
                </button>
                <button onClick={() => { onNavigate('/dashboard/operational'); onCloseMobile(); }} className={navClass('/dashboard/operational')}>
                  Operational Dashboard
                </button>
                <button onClick={() => { onNavigate('/dashboard/maintenance'); onCloseMobile(); }} className={navClass('/dashboard/maintenance')}>
                  Maintenance & SLA KPI
                </button>
                <button onClick={() => { onNavigate('/dashboard/qc'); onCloseMobile(); }} className={navClass('/dashboard/qc')}>
                  QC & Inspection Analytics
                </button>
              </div>
            )}
          </div>

          {/* ASSET MANAGEMENT GROUP */}
          <div>
            <button
              onClick={() => toggleGroup('assets')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest hover:text-white"
            >
              <span className="flex items-center gap-2">
                <Box className="w-3.5 h-3.5 text-orange-400" /> MANAJEMEN ASET
              </span>
              {openGroups.assets ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openGroups.assets && (
              <div className="mt-1 space-y-1 pl-1">
                <button onClick={() => { onNavigate('/assets'); onCloseMobile(); }} className={navClass('/assets')}>
                  <Box className="w-3.5 h-3.5" /> Asset Registry
                </button>
                <button onClick={() => { onNavigate('/locations'); onCloseMobile(); }} className={navClass('/locations')}>
                  <MapPin className="w-3.5 h-3.5" /> Lokasi Bandara
                </button>
                <button onClick={() => { onNavigate('/assets/categories'); onCloseMobile(); }} className={navClass('/assets/categories')}>
                  <Layers className="w-3.5 h-3.5" /> Kategori & Sub
                </button>
                <button onClick={() => { onNavigate('/assets/transfers'); onCloseMobile(); }} className={navClass('/assets/transfers')}>
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Mutasi Aset
                </button>
              </div>
            )}
          </div>

          {/* MAINTENANCE MANAGEMENT GROUP */}
          <div>
            <button
              onClick={() => toggleGroup('maintenance')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest hover:text-white"
            >
              <span className="flex items-center gap-2">
                <Wrench className="w-3.5 h-3.5 text-emerald-400" /> MAINTENANCE & SLA
              </span>
              {openGroups.maintenance ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openGroups.maintenance && (
              <div className="mt-1 space-y-1 pl-1">
                <button onClick={() => { onNavigate('/work-orders'); onCloseMobile(); }} className={navClass('/work-orders')}>
                  <ClipboardList className="w-3.5 h-3.5" /> Work Orders
                </button>
                <button onClick={() => { onNavigate('/maintenance-schedules'); onCloseMobile(); }} className={navClass('/maintenance-schedules')}>
                  <RefreshCw className="w-3.5 h-3.5" /> Maintenance Schedule
                </button>
                {activeRole === 'MAINTENANCE / TEKNISI' && (
                  <button onClick={() => { onNavigate('/mobile/technician'); onCloseMobile(); }} className={navClass('/mobile/technician')}>
                    <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Mobile Teknisi
                  </button>
                )}
              </div>
            )}
          </div>

          {/* INSPECTION & QC GROUP */}
          <div>
            <button
              onClick={() => toggleGroup('inspection')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest hover:text-white"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> INSPEKSI & QC
              </span>
              {openGroups.inspection ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openGroups.inspection && (
              <div className="mt-1 space-y-1 pl-1">
                <button onClick={() => { onNavigate('/inspections'); onCloseMobile(); }} className={navClass('/inspections')}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Inspeksi & Findings
                </button>
              </div>
            )}
          </div>

          {/* SPARE PARTS & VENDORS */}
          <div>
            <button
              onClick={() => toggleGroup('inventory')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest hover:text-white"
            >
              <span className="flex items-center gap-2">
                <Package className="w-3.5 h-3.5 text-purple-400" /> SPARE PART & VENDOR
              </span>
              {openGroups.inventory ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openGroups.inventory && (
              <div className="mt-1 space-y-1 pl-1">
                <button onClick={() => { onNavigate('/spare-parts'); onCloseMobile(); }} className={navClass('/spare-parts')}>
                  <Package className="w-3.5 h-3.5" /> Inventory Spare Part
                </button>
                <button onClick={() => { onNavigate('/vendors'); onCloseMobile(); }} className={navClass('/vendors')}>
                  <Users className="w-3.5 h-3.5" /> Vendor / Kontraktor
                </button>
              </div>
            )}
          </div>

          {/* REPORTS */}
          <div>
            <button onClick={() => { onNavigate('/reports'); onCloseMobile(); }} className={navClass('/reports')}>
              <FileText className="w-4 h-4 text-rose-400" /> Laporan & Export
            </button>
          </div>

          {/* ADMINISTRATION */}
          <div>
            <button
              onClick={() => toggleGroup('admin')}
              className="w-full flex items-center justify-between px-2 py-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest hover:text-white"
            >
              <span className="flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-slate-400" /> 
                <span className="flex items-center gap-1.5">
                  ADMINISTRATOR
                  {activeRole !== 'SUPER ADMIN' && <Lock className="w-3 h-3 text-amber-400" />}
                </span>
              </span>
              {openGroups.admin ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            {openGroups.admin && (
              <div className="mt-1 space-y-1 pl-1">
                <button onClick={() => { onNavigate('/admin/users'); onCloseMobile(); }} className={navClass('/admin/users')}>
                  <Users className="w-3.5 h-3.5" /> 
                  <span className="flex-1 text-left flex items-center justify-between">
                    <span>User & Role</span>
                    {activeRole !== 'SUPER ADMIN' && <Lock className="w-3 h-3 text-amber-400/80" />}
                  </span>
                </button>
                <button onClick={() => { onNavigate('/admin/audit-logs'); onCloseMobile(); }} className={navClass('/admin/audit-logs')}>
                  <ShieldAlert className="w-3.5 h-3.5" /> 
                  <span className="flex-1 text-left flex items-center justify-between">
                    <span>Audit Trail</span>
                    {activeRole !== 'SUPER ADMIN' && <Lock className="w-3 h-3 text-amber-400/80" />}
                  </span>
                </button>
                <button onClick={() => { onNavigate('/admin/settings'); onCloseMobile(); }} className={navClass('/admin/settings')}>
                  <Settings className="w-3.5 h-3.5" /> 
                  <span className="flex-1 text-left flex items-center justify-between">
                    <span>System Branding</span>
                    {activeRole !== 'SUPER ADMIN' && <Lock className="w-3 h-3 text-amber-400/80" />}
                  </span>
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Logged in User Card */}
        <div 
          onClick={() => { onNavigate('/profile'); onCloseMobile(); }}
          className="p-3 bg-slate-800/60 hover:bg-slate-800 m-3 rounded-xl border border-slate-700/60 backdrop-blur-sm cursor-pointer transition-all duration-200 group"
          title="Buka Profil Pengguna"
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-600 shrink-0 shadow-xs"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-xs">
                {currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : 'AD'}
              </div>
            )}
            <div className="truncate">
              <p className="text-white text-xs font-semibold truncate group-hover:text-sky-300 transition">{currentUser?.name || 'Adit Pratama'}</p>
              <p className="text-slate-400 text-[10px] font-medium truncate">{activeRole}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
