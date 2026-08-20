import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, ShieldAlert } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Login } from './pages/Login';

// Pages
import { ExecutiveDashboard } from './pages/Dashboard/ExecutiveDashboard';
import { OperationalDashboard } from './pages/Dashboard/OperationalDashboard';
import { AssetDashboard } from './pages/Dashboard/AssetDashboard';
import { MaintenanceDashboard } from './pages/Dashboard/MaintenanceDashboard';
import { QcDashboard } from './pages/Dashboard/QcDashboard';

import { AssetList } from './pages/AssetManagement/AssetList';
import { AssetDetail } from './pages/AssetManagement/AssetDetail';
import { AssetCategoryList } from './pages/AssetManagement/AssetCategoryList';

import { LocationManagement } from './pages/Locations/LocationManagement';
import { WorkOrderList } from './pages/Maintenance/WorkOrderList';
import { MaintenanceScheduleList } from './pages/Maintenance/MaintenanceScheduleList';
import { InspectionList } from './pages/Inspections/InspectionList';
import { SparePartList } from './pages/SpareParts/SparePartList';
import { VendorList } from './pages/Vendors/VendorList';
import { ReportsPage } from './pages/Reports/ReportsPage';

import { UserManagement } from './pages/Administration/UserManagement';
import { AuditLogsPage } from './pages/Administration/AuditLogsPage';
import { SystemSettings } from './pages/Administration/SystemSettings';
import { UserProfilePage } from './pages/Profile/UserProfilePage';
import { AdminAccessDenied } from './components/common/AdminAccessDenied';
import { TechnicianMobileView } from './pages/TechnicianMobile/TechnicianMobileView';
import { DashboardAnnouncementModal } from './components/common/DashboardAnnouncementModal';

import { QrScannerModal } from './components/common/QrScannerModal';
import { SlaSupervisorToast } from './components/common/SlaSupervisorToast';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, activeRole } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>('/dashboard/executive');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [globalSearchTerm, setGlobalSearchTerm] = useState<string>('');
  const [isQrModalOpen, setIsQrModalOpen] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  // Check URL query params for direct asset deep linking from scanned QR code
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const assetIdParam = params.get('assetId') || params.get('id');
    if (assetIdParam) {
      const foundAsset = api.getAssetById(assetIdParam);
      if (foundAsset) {
        setSelectedAssetId(foundAsset.id);
        setCurrentPath('/assets');
      }
    }
  }, []);

  if (!isAuthenticated) {
    return <Login />;
  }

  const handleNavigate = (path: string) => {
    setCurrentPath(path);
    setSelectedAssetId(null);
  };

  const handleSelectAsset = (assetId: string) => {
    setSelectedAssetId(assetId);
    setCurrentPath('/assets');
  };

  const basePath = currentPath.split('?')[0];

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC] overflow-hidden font-sans text-slate-800 antialiased">
      
      {/* Sidebar */}
      <Sidebar
        currentPath={basePath}
        onNavigate={handleNavigate}
        isOpenMobile={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Dashboard Announcement Popup (Triggers 3 sec after accessing dashboard with blur backdrop) */}
        <DashboardAnnouncementModal currentPath={currentPath} />

        {/* Scrollable Container with Sticky Glass Header */}
        <div 
          onScroll={(e) => setIsScrolled(e.currentTarget.scrollTop > 10)}
          className="flex-1 overflow-y-auto bg-[#F1F5F9] custom-scrollbar relative flex flex-col min-h-full"
        >
          {/* Top Header Bar */}
          <Header
            isScrolled={isScrolled}
            onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)}
            onNavigate={handleNavigate}
          />

          {/* Page Content View */}
          <main className="p-6 space-y-6 flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPath + (selectedAssetId || '')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-full"
            >
              {/* Detail View for 12-Stage Lifecycle Asset */}
              {basePath === '/assets' && selectedAssetId ? (
                <AssetDetail
                  assetId={selectedAssetId}
                  onBack={() => setSelectedAssetId(null)}
                />
              ) : (
                <>
                  {/* Dashboards */}
                  {basePath === '/dashboard/executive' && <ExecutiveDashboard />}
                  {basePath === '/dashboard/operational' && <OperationalDashboard onNavigate={handleNavigate} />}
                  {(basePath === '/dashboard/assets' || basePath === '/dashboard/asset') && <AssetDashboard />}
                  {basePath === '/dashboard/maintenance' && <MaintenanceDashboard />}
                  {basePath === '/dashboard/qc' && <QcDashboard />}

                  {/* Asset Management */}
                  {basePath === '/assets' && (
                    <AssetList
                      onSelectAsset={handleSelectAsset}
                      initialSearch={globalSearchTerm}
                    />
                  )}
                  {basePath === '/assets/categories' && <AssetCategoryList />}
                  {basePath === '/assets/transfers' && (
                    <AssetList
                      onSelectAsset={handleSelectAsset}
                      initialSearch="TRANSFERRED"
                      isTransferPage={true}
                    />
                  )}
                  {basePath === '/assets/disposals' && (
                    <AssetList
                      onSelectAsset={handleSelectAsset}
                      initialSearch="DISPOSED"
                    />
                  )}

                  {/* Locations */}
                  {basePath === '/locations' && <LocationManagement />}

                  {/* Maintenance */}
                  {basePath === '/work-orders' && (
                    <WorkOrderList autoOpenCreateModal={currentPath.includes('action=new')} />
                  )}
                  {basePath === '/maintenance-schedules' && <MaintenanceScheduleList />}

                  {/* QC & Inspections */}
                  {basePath === '/inspections' && <InspectionList />}

                  {/* Inventory & Vendors */}
                  {basePath === '/spare-parts' && <SparePartList />}
                  {basePath === '/vendors' && <VendorList />}

                  {/* Reports */}
                  {basePath === '/reports' && <ReportsPage />}

                  {/* Administration (SUPER ADMIN ONLY) */}
                  {basePath.startsWith('/admin') && (
                    activeRole !== 'SUPER ADMIN' ? (
                      <div className="relative w-full min-h-[75vh]">
                        {/* Administrator Page in Blur Mode */}
                        <div className="filter blur-md pointer-events-none select-none opacity-40 space-y-6">
                          {basePath === '/admin/audit-logs' ? (
                            <AuditLogsPage />
                          ) : basePath === '/admin/settings' ? (
                            <SystemSettings />
                          ) : (
                            <UserManagement />
                          )}
                        </div>

                        {/* Super Admin Password Requirement Popup Overlay */}
                        <AdminAccessDenied activeRole={activeRole} onNavigate={handleNavigate} />
                      </div>
                    ) : (
                      <>
                        {basePath === '/admin/users' && <UserManagement />}
                        {basePath === '/admin/audit-logs' && <AuditLogsPage />}
                        {basePath === '/admin/settings' && <SystemSettings />}
                      </>
                    )
                  )}

                  {/* User Profile (ALL ROLES) */}
                  {basePath === '/profile' && <UserProfilePage />}

                  {/* Mobile View (MAINTENANCE / TEKNISI ONLY) */}
                  {basePath === '/mobile/technician' && (
                    activeRole !== 'MAINTENANCE / TEKNISI' ? (
                      <div className="p-8 max-w-lg mx-auto my-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xl space-y-4">
                        <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-200/60 shadow-xs">
                          <Lock className="w-7 h-7" />
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-base">Akses Khusus Teknisi / Maintenance</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Halaman <strong>Mobile Teknisi Field</strong> disembunyikan dan hanya dapat diakses oleh pengguna dengan role <strong>MAINTENANCE / TEKNISI</strong>.
                        </p>
                        <button
                          onClick={() => handleNavigate('/dashboard/executive')}
                          className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer inline-flex items-center gap-2"
                        >
                          Kembali ke Dashboard
                        </button>
                      </div>
                    ) : (
                      <TechnicianMobileView />
                    )
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer with Server Connection Status */}
        <Footer />
        </div>
      </div>

      {/* Supervisor SLA Alert Toast */}
      <SlaSupervisorToast onNavigate={handleNavigate} />

      {/* Global QR Scanner Modal */}
      {isQrModalOpen && (
        <QrScannerModal
          isOpen={true}
          onClose={() => setIsQrModalOpen(false)}
        />
      )}

    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
