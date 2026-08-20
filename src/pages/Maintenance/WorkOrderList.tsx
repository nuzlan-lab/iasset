import React, { useState, useEffect, useMemo } from 'react';
import { 
  Wrench, Plus, Search, Filter, Clock, CheckCircle2, 
  AlertTriangle, UserCheck, ShieldCheck, FileText, ChevronRight,
  QrCode, Camera, MapPin, X, Box, Check
} from 'lucide-react';
import { api } from '../../services/api';
import { WorkOrder, WorkOrderStatus, PriorityLevel, Asset } from '../../types';
import { BadgeStatus } from '../../components/common/BadgeStatus';
import { DigitalSignature } from '../../components/common/DigitalSignature';
import { QrScannerModal } from '../../components/common/QrScannerModal';
import { useAuth } from '../../context/AuthContext';

interface WorkOrderListProps {
  autoOpenCreateModal?: boolean;
}

export const WorkOrderList: React.FC<WorkOrderListProps> = ({ autoOpenCreateModal = false }) => {
  const { user, activeRole, triggerSlaCheck } = useAuth();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(() => api.getWorkOrders());
  const assets = api.getAssets();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [selectedSla, setSelectedSla] = useState<string>('ALL');

  // Modals
  const [isNewWoOpen, setIsNewWoOpen] = useState(autoOpenCreateModal);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [isScannedViaQr, setIsScannedViaQr] = useState(false);

  useEffect(() => {
    if (autoOpenCreateModal) {
      setIsNewWoOpen(true);
    }
  }, [autoOpenCreateModal]);
  const [activeWoDetail, setActiveWoDetail] = useState<WorkOrder | null>(null);

  // New WO Form State
  const [newAssetId, setNewAssetId] = useState(assets[0]?.id || '');
  const [newType, setNewType] = useState<'CORRECTIVE' | 'PREVENTIVE' | 'INSPECTION' | 'EMERGENCY'>('CORRECTIVE');
  const [newPriority, setNewPriority] = useState<PriorityLevel>('HIGH');
  const [newProblem, setNewProblem] = useState('');

  const selectedAsset = useMemo(() => {
    return assets.find(a => a.id === newAssetId) || assets[0];
  }, [assets, newAssetId]);

  const handleAssetScanned = (scannedAsset: Asset) => {
    setNewAssetId(scannedAsset.id);
    setIsScannedViaQr(true);
    setIsQrScannerOpen(false);

    // Auto set priority based on asset criticality or condition
    if (scannedAsset.criticality === 'CRITICAL' || scannedAsset.condition === 'CRITICAL' || scannedAsset.status === 'DAMAGED') {
      setNewPriority('EMERGENCY');
    } else if (scannedAsset.criticality === 'HIGH' || scannedAsset.condition === 'POOR') {
      setNewPriority('HIGH');
    }
  };

  // Status Update State inside Detail Modal
  const [nextStatus, setNextStatus] = useState<WorkOrderStatus>('IN PROGRESS');
  const [technicianNote, setTechnicianNote] = useState('');
  const [signatureData, setSignatureData] = useState<string | null>(null);

  const refreshWos = () => {
    triggerSlaCheck();
    setWorkOrders(api.getWorkOrders());
  };

  const slaCounts = useMemo(() => {
    const overdue = workOrders.filter(w => w.slaStatus === 'OVERDUE' && w.status !== 'COMPLETED' && w.status !== 'VERIFIED' && w.status !== 'CLOSED').length;
    const warning = workOrders.filter(w => w.slaStatus === 'WARNING' && w.status !== 'COMPLETED' && w.status !== 'VERIFIED' && w.status !== 'CLOSED').length;
    const onTime = workOrders.filter(w => w.slaStatus === 'ON TIME').length;
    return { overdue, warning, onTime };
  }, [workOrders]);

  const filteredWos = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();
    return workOrders.filter(w => {
      const matchSearch = !term || 
        (w.workOrderNumber || '').toLowerCase().includes(term) ||
        (w.assetName || '').toLowerCase().includes(term) ||
        (w.problemDescription || '').toLowerCase().includes(term) ||
        (w.technicianName || '').toLowerCase().includes(term);

      const matchStatus = selectedStatus === 'ALL' || w.status === selectedStatus;
      const matchPriority = selectedPriority === 'ALL' || w.priority === selectedPriority;
      const matchSla = selectedSla === 'ALL' || w.slaStatus === selectedSla;

      return matchSearch && matchStatus && matchPriority && matchSla;
    });
  }, [workOrders, searchTerm, selectedStatus, selectedPriority, selectedSla]);

  const handleCreateWo = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAsset = assets.find(a => a.id === newAssetId) || assets[0];

    api.createWorkOrder({
      assetId: targetAsset.id,
      assetCode: targetAsset.assetCode,
      assetName: targetAsset.name,
      location: targetAsset.locationDetails.terminal,
      type: newType,
      priority: newPriority,
      criticality: targetAsset.criticality,
      status: 'NEW',
      problemDescription: newProblem || 'Kendala operasional dilaporkan oleh petugas lapangan.',
      requesterName: user?.name || 'Petugas AOCC',
      createdDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      targetCompletion: new Date(Date.now() + 4 * 3600000).toISOString().replace('T', ' ').slice(0, 16),
      slaStatus: 'ON TIME',
      laborCost: 0,
      materialCost: 0,
      totalCost: 0
    });

    refreshWos();
    setIsNewWoOpen(false);
    setNewProblem('');
  };

  const handleUpdateWoStatus = (wo: WorkOrder) => {
    api.updateWorkOrderStatus(
      wo.id, 
      nextStatus, 
      user?.name || 'Teknisi KNO', 
      technicianNote, 
      signatureData || undefined
    );
    refreshWos();
    setActiveWoDetail(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Wrench className="w-6 h-6 text-sky-600" />
            <h2 className="text-lg font-black text-slate-900">Manajemen Work Order & Pemeliharaan KNO</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Sistem penanganan tiket kerusakan, penugasan teknisi, monitoring SLA, dan verifikasi QC.
          </p>
        </div>

        <button
          onClick={() => setIsNewWoOpen(true)}
          className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition"
        >
          <Plus className="w-4 h-4" /> Buat Tiket Work Order Baru
        </button>
      </div>

      {/* SLA Status Monitoring Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setSelectedSla(selectedSla === 'OVERDUE' ? 'ALL' : 'OVERDUE')}
          className={`p-4 rounded-2xl border transition text-left cursor-pointer flex items-center justify-between ${
            selectedSla === 'OVERDUE'
              ? 'bg-rose-600 text-white border-rose-700 shadow-md ring-2 ring-rose-400'
              : 'bg-white hover:bg-rose-50 border-rose-200 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${selectedSla === 'OVERDUE' ? 'bg-white/20' : 'bg-rose-100 text-rose-700'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className={`text-[11px] font-extrabold uppercase ${selectedSla === 'OVERDUE' ? 'text-rose-100' : 'text-slate-500'}`}>
                OVERDUE SLA (Melewati Target)
              </p>
              <h3 className={`text-xl font-black ${selectedSla === 'OVERDUE' ? 'text-white' : 'text-rose-700'}`}>
                {slaCounts.overdue} Work Order
              </h3>
            </div>
          </div>
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${selectedSla === 'OVERDUE' ? 'bg-white/20' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
            {selectedSla === 'OVERDUE' ? 'Aktif' : 'Filter'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedSla(selectedSla === 'WARNING' ? 'ALL' : 'WARNING')}
          className={`p-4 rounded-2xl border transition text-left cursor-pointer flex items-center justify-between ${
            selectedSla === 'WARNING'
              ? 'bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-300'
              : 'bg-white hover:bg-amber-50 border-amber-200 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${selectedSla === 'WARNING' ? 'bg-white/20' : 'bg-amber-100 text-amber-700'}`}>
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className={`text-[11px] font-extrabold uppercase ${selectedSla === 'WARNING' ? 'text-amber-100' : 'text-slate-500'}`}>
                WARNING SLA (&lt; 2 Jam Sisa)
              </p>
              <h3 className={`text-xl font-black ${selectedSla === 'WARNING' ? 'text-white' : 'text-amber-700'}`}>
                {slaCounts.warning} Work Order
              </h3>
            </div>
          </div>
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${selectedSla === 'WARNING' ? 'bg-white/20' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
            {selectedSla === 'WARNING' ? 'Aktif' : 'Filter'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedSla(selectedSla === 'ON TIME' ? 'ALL' : 'ON TIME')}
          className={`p-4 rounded-2xl border transition text-left cursor-pointer flex items-center justify-between ${
            selectedSla === 'ON TIME'
              ? 'bg-emerald-600 text-white border-emerald-700 shadow-md ring-2 ring-emerald-300'
              : 'bg-white hover:bg-emerald-50 border-emerald-200 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${selectedSla === 'ON TIME' ? 'bg-white/20' : 'bg-emerald-100 text-emerald-700'}`}>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className={`text-[11px] font-extrabold uppercase ${selectedSla === 'ON TIME' ? 'text-emerald-100' : 'text-slate-500'}`}>
                ON TIME SLA (Sesuai Target)
              </p>
              <h3 className={`text-xl font-black ${selectedSla === 'ON TIME' ? 'text-white' : 'text-emerald-700'}`}>
                {slaCounts.onTime} Work Order
              </h3>
            </div>
          </div>
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${selectedSla === 'ON TIME' ? 'bg-white/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
            {selectedSla === 'ON TIME' ? 'Aktif' : 'Filter'}
          </span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Cari No. WO, aset, teknisi..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 font-medium"
          />
        </div>

        <select
          value={selectedSla}
          onChange={e => setSelectedSla(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-bold text-slate-800"
        >
          <option value="ALL">Semua Status SLA Target</option>
          <option value="OVERDUE">🚨 OVERDUE SLA</option>
          <option value="WARNING">⚠️ WARNING SLA (&lt; 2 Jam)</option>
          <option value="ON TIME">🟢 ON TIME SLA</option>
        </select>

        <select
          value={selectedStatus}
          onChange={e => setSelectedStatus(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-medium"
        >
          <option value="ALL">Semua Status Workflow</option>
          <option value="NEW">NEW</option>
          <option value="APPROVED">APPROVED</option>
          <option value="ASSIGNED">ASSIGNED</option>
          <option value="IN PROGRESS">IN PROGRESS</option>
          <option value="WAITING PART">WAITING PART</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="QC INSPECTION">QC INSPECTION</option>
          <option value="VERIFIED">VERIFIED</option>
          <option value="CLOSED">CLOSED</option>
        </select>

        <select
          value={selectedPriority}
          onChange={e => setSelectedPriority(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-medium"
        >
          <option value="ALL">Semua Prioritas Pekerjaan</option>
          <option value="EMERGENCY">EMERGENCY</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>

        <button
          type="button"
          onClick={refreshWos}
          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          title="Jalankan Evaluasi SLA Background Sekarang"
        >
          <Clock className="w-3.5 h-3.5 text-sky-600" />
          <span>Evaluasi SLA</span>
        </button>
      </div>

      {/* Work Order Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="p-3.5">No. WO & Tipe</th>
                <th className="p-3.5">Nama Aset & Lokasi</th>
                <th className="p-3.5">Prioritas</th>
                <th className="p-3.5">SLA Target</th>
                <th className="p-3.5">Teknisi</th>
                <th className="p-3.5">Status Pekerjaan</th>
                <th className="p-3.5 text-center">Aksi Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredWos.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50 transition">
                  <td className="p-3.5">
                    <span className="font-mono font-bold text-sky-700 block">{w.workOrderNumber}</span>
                    <span className="text-[10px] text-slate-400 uppercase">{w.type}</span>
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900">{w.assetName}</div>
                    <div className="text-[11px] text-slate-500">{w.location}</div>
                  </td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded ${
                      w.priority === 'EMERGENCY' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {w.priority}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="text-slate-800 font-mono font-bold text-[11px]">{w.targetCompletion}</div>
                    <BadgeStatus status={w.slaStatus} size="sm" />
                  </td>
                  <td className="p-3.5 text-slate-700 font-semibold">
                    {w.technicianName || 'Belum ditugaskan'}
                  </td>
                  <td className="p-3.5"><BadgeStatus status={w.status} size="sm" /></td>
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => {
                        setActiveWoDetail(w);
                        setNextStatus(w.status);
                      }}
                      className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold rounded-lg border border-sky-200 transition text-[11px] flex items-center gap-1 mx-auto"
                    >
                      Update / Process <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal New WO */}
      {isNewWoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto my-auto shadow-2xl border border-slate-100">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">Buat Tiket Work Order Kerusakan Aset Baru</h3>
                <p className="text-[11px] text-slate-500">Pilih atau scan QR Code aset untuk terhubung langsung pada database eksisting.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewWoOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick QR Code Scan Action Banner */}
            <div className="p-3.5 bg-gradient-to-r from-sky-900 via-slate-900 to-sky-950 text-white rounded-2xl border border-sky-700/50 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/30 shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-wider block">
                    Kamera HP / QR Scanner
                  </span>
                  <h4 className="font-extrabold text-white text-xs">Scan QR Code Tag Aset</h4>
                  <p className="text-[10px] text-slate-300">Otomatis isi form dari database aset eksisting KNO</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsQrScannerOpen(true)}
                className="px-3.5 py-2 bg-sky-500 hover:bg-sky-400 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition cursor-pointer shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>Scan QR</span>
              </button>
            </div>
            
            <form onSubmit={handleCreateWo} className="space-y-3.5">
              
              {/* Asset Selection */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Pilih Aset Bermasalah *</label>
                  {isScannedViaQr && (
                    <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Auto-Filled via QR Scan
                    </span>
                  )}
                </div>
                <select
                  value={newAssetId}
                  onChange={e => {
                    setNewAssetId(e.target.value);
                    setIsScannedViaQr(false);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold text-slate-900 text-xs outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.assetCode} - {a.name} ({a.locationDetails?.terminal || 'KNO'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Connected Asset Preview Card */}
              {selectedAsset && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {selectedAsset.photoUrl ? (
                        <img
                          src={selectedAsset.photoUrl}
                          alt={selectedAsset.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 font-bold flex items-center justify-center shrink-0">
                          <Box className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-extrabold text-sky-700 text-xs">{selectedAsset.assetCode}</span>
                          <span className="text-[10px] text-slate-400 font-mono">({selectedAsset.serialNumber || 'SN-NA'})</span>
                        </div>
                        <h5 className="font-extrabold text-slate-900 text-xs line-clamp-1">{selectedAsset.name}</h5>
                        <p className="text-[10px] text-slate-500">{selectedAsset.brand} {selectedAsset.model} • {selectedAsset.category}</p>
                      </div>
                    </div>
                    <BadgeStatus status={selectedAsset.condition} size="sm" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2.5 rounded-xl border border-slate-200/80">
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px]">Lokasi Terminal & Area:</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-sky-600 shrink-0" />
                        {selectedAsset.locationDetails?.terminal} ({selectedAsset.locationDetails?.equipmentLocation || selectedAsset.locationDetails?.area})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px]">Penanggung Jawab:</span>
                      <span className="font-bold text-slate-800 truncate block">
                        {selectedAsset.responsiblePerson || 'Petugas Bandara KNO'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tipe Pekerjaan</label>
                  <select
                    value={newType}
                    onChange={e => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
                  >
                    <option value="CORRECTIVE">CORRECTIVE (Perbaikan)</option>
                    <option value="PREVENTIVE">PREVENTIVE (Rutin)</option>
                    <option value="INSPECTION">INSPECTION</option>
                    <option value="EMERGENCY">EMERGENCY (Darurat)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tingkat Prioritas SLA</label>
                  <select
                    value={newPriority}
                    onChange={e => setNewPriority(e.target.value as PriorityLevel)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold text-rose-700"
                  >
                    <option value="EMERGENCY">EMERGENCY (SLA 1 Jam)</option>
                    <option value="HIGH">HIGH (SLA 4 Jam)</option>
                    <option value="MEDIUM">MEDIUM (SLA 24 Jam)</option>
                    <option value="LOW">LOW (SLA 48 Jam)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi Kerusakan / Kendala *</label>
                <textarea
                  required
                  value={newProblem}
                  onChange={e => setNewProblem(e.target.value)}
                  placeholder="Jelaskan detail kerusakan fisik, bunyi abnormal, atau kode error..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl h-24 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewWoOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl font-bold hover:bg-slate-100 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl shadow-sm transition cursor-pointer"
                >
                  Simpan & Terbitkan Tiket WO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Scanner Modal Integration */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onAssetFound={handleAssetScanned}
      />

      {/* Modal Process WO & Signoff */}
      {activeWoDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-slate-200 pb-3">
              <div>
                <span className="font-mono font-bold text-sky-700 text-xs">{activeWoDetail.workOrderNumber}</span>
                <h3 className="font-extrabold text-slate-900 text-base">{activeWoDetail.assetName}</h3>
                <p className="text-slate-500">{activeWoDetail.location}</p>
              </div>
              <BadgeStatus status={activeWoDetail.status} size="lg" />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="font-bold text-slate-500 uppercase text-[10px]">Laporan Kendala:</span>
              <p className="text-slate-800 font-medium">{activeWoDetail.problemDescription}</p>
            </div>

            {/* Workflow status advance */}
            <div className="space-y-3 pt-2">
              <label className="block font-bold text-slate-800">Update Status Work Order Workflow *</label>
              <select
                value={nextStatus}
                onChange={e => setNextStatus(e.target.value as WorkOrderStatus)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold text-sky-900"
              >
                <option value="NEW">1. NEW (Tiket Dilaporkan)</option>
                <option value="APPROVED">2. APPROVED (Disetujui Supervisor)</option>
                <option value="ASSIGNED">3. ASSIGNED (Teknisi Ditunjuk)</option>
                <option value="IN PROGRESS">4. IN PROGRESS (Dalam Perbaikan)</option>
                <option value="WAITING PART">5. WAITING PART (Menunggu Sparepart)</option>
                <option value="COMPLETED">6. COMPLETED (Perbaikan Selesai)</option>
                <option value="QC INSPECTION">7. QC INSPECTION (Inspeksi QC)</option>
                <option value="VERIFIED">8. VERIFIED (Terverifikasi Disetujui)</option>
                <option value="CLOSED">9. CLOSED (Tiket Ditutup)</option>
              </select>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Catatan Tindakan Teknisi / Supervisor</label>
                <textarea
                  value={technicianNote}
                  onChange={e => setTechnicianNote(e.target.value)}
                  placeholder="Catatan penanganan, tindakan perbaikan, pergantian komponen..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl h-20 outline-none"
                />
              </div>

              {/* Digital Signature Canvas for Verification */}
              {(nextStatus === 'COMPLETED' || nextStatus === 'VERIFIED' || nextStatus === 'CLOSED') && (
                <div className="pt-2">
                  <span className="block font-bold text-slate-800 mb-1">Tanda Tangan Digital Verifikasi Teknisi / Supervisor:</span>
                  <DigitalSignature onSave={(dataUrl) => setSignatureData(dataUrl)} />
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
              <button onClick={() => setActiveWoDetail(null)} className="px-4 py-2 border rounded-xl font-bold">
                Tutup
              </button>
              <button
                onClick={() => handleUpdateWoStatus(activeWoDetail)}
                className="px-5 py-2 bg-sky-600 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" /> Simpan Update Status
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
