import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, Plus, CheckCircle2, AlertTriangle, Search, Filter, 
  QrCode, FileText, Camera, MapPin, User, Check, X, AlertOctagon, 
  ArrowRight, Printer, Sparkles, ExternalLink, RefreshCw, Trash2,
  CheckSquare, Activity, Wrench, ShieldAlert
} from 'lucide-react';
import { api } from '../../services/api';
import { 
  Inspection, InspectionCheckitem, InspectionFinding, 
  InspectionResultStatus, CriticalityLevel, Asset 
} from '../../types';
import { BadgeStatus } from '../../components/common/BadgeStatus';
import { DigitalSignature } from '../../components/common/DigitalSignature';
import { QrScannerModal } from '../../components/common/QrScannerModal';
import { useAuth } from '../../context/AuthContext';

// Standard checklist template generator
const DEFAULT_CHECKLIST_ITEMS: Omit<InspectionCheckitem, 'id'>[] = [
  { itemText: 'Kondisi Fisik, Structural Body, Enclosure & Kebersihan Unit', result: 'PASS' },
  { itemText: 'Sistem Kelistrikan, Cable Harnessing & Terkoneksi Grounding', result: 'PASS' },
  { itemText: 'Fungsi Sensor Optik, Indicator Lamp & Safety Interlock System', result: 'PASS' },
  { itemText: 'Kondisi Mekanikal, Motor Drive, Belt Tension & Pelumasan', result: 'PASS' },
  { itemText: 'Uji Coba Respon Operasional, Vibrasi & Level Kebisingan', result: 'PASS' }
];

export const InspectionList: React.FC = () => {
  const { currentUser, activeRole, canAccessModule, refreshData } = useAuth();
  const [inspections, setInspections] = useState<Inspection[]>(() => api.getInspections());
  const [assets] = useState<Asset[]>(() => api.getAssets());

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [filterResult, setFilterResult] = useState<string>('ALL');
  const [filterRisk, setFilterRisk] = useState<string>('ALL');

  // Modals state
  const [isNewInspModalOpen, setIsNewInspModalOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [activeInspectionDetail, setActiveInspectionDetail] = useState<Inspection | null>(null);

  // New Inspection Form State
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id || '');
  const [isAssetFromQr, setIsAssetFromQr] = useState(false);
  const [inspectorName, setInspectorName] = useState<string>(currentUser?.name || 'Dedi Kurniawan, S.T.');
  const [inspectionDate, setInspectionDate] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
  });
  const [overallResult, setOverallResult] = useState<InspectionResultStatus>('PASS');
  const [riskLevel, setRiskLevel] = useState<CriticalityLevel>('LOW');
  const [summaryRecommendations, setSummaryRecommendations] = useState<string>('');
  const [photoEvidenceUrl, setPhotoEvidenceUrl] = useState<string>('');
  const [inspectorSignature, setInspectorSignature] = useState<string>('');
  const [autoCreateWorkOrder, setAutoCreateWorkOrder] = useState<boolean>(true);

  // Dynamic Checklists
  const [checklists, setChecklists] = useState<InspectionCheckitem[]>(() => 
    DEFAULT_CHECKLIST_ITEMS.map((item, idx) => ({
      id: `ck-${Date.now()}-${idx}`,
      ...item
    }))
  );
  const [newCustomCheckitem, setNewCustomCheckitem] = useState('');

  // Dynamic Findings
  const [findings, setFindings] = useState<InspectionFinding[]>([]);

  // Calculate statistics
  const metrics = useMemo(() => {
    const total = inspections.length;
    const passCount = inspections.filter(i => i.overallResult === 'PASS' || i.overallResult === 'PASS WITH NOTE').length;
    const failCount = inspections.filter(i => i.overallResult === 'FAIL').length;
    const passRate = total > 0 ? Math.round((passCount / total) * 100) : 100;
    
    // Count total findings
    const totalFindings = inspections.reduce((acc, i) => acc + (i.findings ? i.findings.length : 0), 0);
    const criticalFindings = inspections.filter(i => i.riskLevel === 'CRITICAL' || i.riskLevel === 'HIGH').length;

    return { total, passCount, failCount, passRate, totalFindings, criticalFindings };
  }, [inspections]);

  // Selected asset object
  const selectedAsset = useMemo(() => {
    return assets.find(a => a.id === selectedAssetId) || assets[0];
  }, [assets, selectedAssetId]);

  // Filtered list
  const filteredInspections = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();
    return inspections.filter(i => {
      const matchSearch = (
        (i.inspectionNumber || '').toLowerCase().includes(term) ||
        (i.assetName || '').toLowerCase().includes(term) ||
        (i.assetCode || '').toLowerCase().includes(term) ||
        (i.inspectorName || '').toLowerCase().includes(term) ||
        (i.location || '').toLowerCase().includes(term)
      );

      const matchResult = filterResult === 'ALL' || i.overallResult === filterResult;
      const matchRisk = filterRisk === 'ALL' || i.riskLevel === filterRisk;

      return matchSearch && matchResult && matchRisk;
    });
  }, [inspections, searchTerm, filterResult, filterRisk]);

  // Handle QR code asset scan
  const handleAssetScanned = (scannedAsset: Asset) => {
    setSelectedAssetId(scannedAsset.id);
    setIsAssetFromQr(true);
    setIsQrScannerOpen(false);
    if (scannedAsset.photoUrl) {
      setPhotoEvidenceUrl(scannedAsset.photoUrl);
    }
  };

  // Checklist handler
  const handleChecklistResultChange = (id: string, result: InspectionResultStatus) => {
    setChecklists(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, result };
      }
      return c;
    }));

    // Auto update overall result recommendation if any item FAILS
    const updatedList = checklists.map(c => c.id === id ? { ...c, result } : c);
    const hasFail = updatedList.some(c => c.result === 'FAIL');
    const hasNote = updatedList.some(c => c.result === 'PASS WITH NOTE');

    if (hasFail) {
      setOverallResult('FAIL');
      setRiskLevel('CRITICAL');
    } else if (hasNote && overallResult !== 'FAIL') {
      setOverallResult('PASS WITH NOTE');
      if (riskLevel === 'LOW') setRiskLevel('MEDIUM');
    }
  };

  const handleChecklistNoteChange = (id: string, notes: string) => {
    setChecklists(prev => prev.map(c => c.id === id ? { ...c, notes } : c));
  };

  const handleAddCustomCheckitem = () => {
    if (!newCustomCheckitem.trim()) return;
    setChecklists(prev => [
      ...prev,
      {
        id: `ck-cust-${Date.now()}`,
        itemText: newCustomCheckitem.trim(),
        result: 'PASS',
        notes: ''
      }
    ]);
    setNewCustomCheckitem('');
  };

  const handleRemoveCheckitem = (id: string) => {
    setChecklists(prev => prev.filter(c => c.id !== id));
  };

  // Findings handlers
  const handleAddFinding = () => {
    const newFinding: InspectionFinding = {
      id: `fnd-${Date.now()}-${findings.length + 1}`,
      description: '',
      riskLevel: 'MEDIUM',
      recommendation: '',
      correctiveActionRequired: '',
      correctiveStatus: 'OPEN'
    };
    setFindings(prev => [...prev, newFinding]);
  };

  const handleUpdateFinding = (id: string, updatedField: Partial<InspectionFinding>) => {
    setFindings(prev => prev.map(f => f.id === id ? { ...f, ...updatedField } : f));
  };

  const handleRemoveFinding = (id: string) => {
    setFindings(prev => prev.filter(f => f.id !== id));
  };

  // Handle Form Submit
  const handleSaveInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    const formattedDate = inspectionDate ? inspectionDate.replace('T', ' ') : new Date().toISOString().slice(0, 16).replace('T', ' ');

    const newInspData: Partial<Inspection> = {
      assetId: selectedAsset.id,
      assetCode: selectedAsset.assetCode,
      assetName: selectedAsset.name,
      location: `${selectedAsset.locationDetails?.terminal || 'Terminal KNO'} - ${selectedAsset.locationDetails?.area || 'Area Bandara'}`,
      inspectorName: inspectorName || currentUser?.name || 'QC Inspector KNO',
      date: formattedDate,
      overallResult,
      riskLevel,
      checklists,
      findings,
      recommendations: summaryRecommendations || (overallResult === 'FAIL' 
        ? 'Aset dinyatakan GAGAL INSPEKSI QC. Perlu tindakan perbaikan segera.' 
        : 'Aset dinyatakan LULUS INSPEKSI QC dan siap beroperasi.'),
      photoEvidenceUrl: photoEvidenceUrl || selectedAsset.photoUrl,
      inspectorSignature: inspectorSignature || `Signed by ${inspectorName}`,
      status: 'COMPLETED'
    };

    const saved = api.saveInspection(newInspData);

    // Auto create Work Order if FAIL and autoCreateWorkOrder is true
    if (overallResult === 'FAIL' && autoCreateWorkOrder) {
      api.saveWorkOrder({
        assetId: selectedAsset.id,
        assetCode: selectedAsset.assetCode,
        assetName: selectedAsset.name,
        location: selectedAsset.locationDetails?.area || selectedAsset.locationDetails?.terminal || 'Kualanamu',
        problemDescription: `[HASIL INSPEKSI QC FAIL #${saved.inspectionNumber}] ${summaryRecommendations || 'Kerusakan atau kegagalan uji kelaikan operasional.'}`,
        priority: riskLevel === 'CRITICAL' ? 'EMERGENCY' : 'HIGH',
        criticality: riskLevel,
        requesterName: `QC Inspector (${inspectorName})`,
        type: 'CORRECTIVE',
        status: 'NEW'
      });
    }

    setInspections(api.getInspections());
    if (refreshData) refreshData();

    // Reset Form & Close
    setIsNewInspModalOpen(false);
    setFindings([]);
    setSummaryRecommendations('');
    setPhotoEvidenceUrl('');
    setInspectorSignature('');
    setIsAssetFromQr(false);
  };

  const isQcUser = activeRole === 'QC / INSPECTOR' || activeRole === 'SUPER ADMIN' || activeRole === 'SUPERVISOR' || activeRole === 'ASSET ADMIN';

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Action Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-100 text-sky-700 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">Inspeksi & Quality Control (QC) Kualanamu</h2>
                {isQcUser && (
                  <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Role QC Inspector Active
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Pemeriksaan kelaikan operasi, audit standar keselamatan penerbangan, dan registrasi temuan perbaikan (findings).
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end md:self-auto w-full md:w-auto">
          <button
            onClick={() => setIsQrScannerOpen(true)}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer border border-slate-200"
            title="Scan QR Code Tag Aset"
          >
            <QrCode className="w-4 h-4 text-sky-600" />
            <span>Scan Tag Aset</span>
          </button>

          {isQcUser && (
            <button
              onClick={() => setIsNewInspModalOpen(true)}
              className="flex-1 md:flex-none px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Inspeksi QC Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Metric Cards Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Inspeksi</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{metrics.total}</h3>
            <span className="text-[10px] font-semibold text-slate-500">Record Terdata</span>
          </div>
          <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pass Rate QC</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-0.5">{metrics.passRate}%</h3>
            <span className="text-[10px] font-semibold text-emerald-700">{metrics.passCount} Lulus Uji</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Inspeksi FAIL (Gagal)</p>
            <h3 className="text-2xl font-black text-rose-600 mt-0.5">{metrics.failCount}</h3>
            <span className="text-[10px] font-semibold text-rose-700">Perlu Work Order</span>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
            <AlertOctagon className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Risiko Tinggi / Findings</p>
            <h3 className="text-2xl font-black text-amber-600 mt-0.5">{metrics.totalFindings}</h3>
            <span className="text-[10px] font-semibold text-amber-700">{metrics.criticalFindings} Risiko Tinggi</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Cari no. inspeksi, kode/nama aset, inspector QC, atau lokasi..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 font-semibold"
          />
        </div>

        <div className="flex gap-2">
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-bold text-slate-500 text-[11px]">Hasil QC:</span>
            <select
              value={filterResult}
              onChange={e => setFilterResult(e.target.value)}
              className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="ALL">Semua Hasil</option>
              <option value="PASS">PASS</option>
              <option value="PASS WITH NOTE">PASS WITH NOTE</option>
              <option value="FAIL">FAIL</option>
              <option value="NOT APPLICABLE">N/A</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1">
            <span className="font-bold text-slate-500 text-[11px]">Tingkat Risiko:</span>
            <select
              value={filterRisk}
              onChange={e => setFilterRisk(e.target.value)}
              className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="ALL">Semua Risiko</option>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
        </div>
      </div>

      {/* Inspections Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-extrabold tracking-wider">
                <th className="p-3.5">No. Inspeksi & Tanggal</th>
                <th className="p-3.5">Kode & Nama Aset</th>
                <th className="p-3.5">Inspector QC</th>
                <th className="p-3.5">Lokasi Bandara</th>
                <th className="p-3.5">Risiko</th>
                <th className="p-3.5">Hasil QC</th>
                <th className="p-3.5 text-center">Temuan (Findings)</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredInspections.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-bold">
                    Tidak ada data inspeksi QC yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredInspections.map((i) => (
                  <tr 
                    key={i.id} 
                    onClick={() => setActiveInspectionDetail(i)}
                    className="hover:bg-sky-50/50 transition cursor-pointer"
                  >
                    <td className="p-3.5">
                      <span className="font-mono font-black text-sky-700 block">{i.inspectionNumber}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{i.date}</span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-mono text-[10px] text-slate-500 font-bold block">{i.assetCode}</span>
                      <span className="font-bold text-slate-900 line-clamp-1">{i.assetName}</span>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{i.inspectorName}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-600 max-w-xs truncate">
                      <div className="flex items-center gap-1 text-[11px]">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{i.location}</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <BadgeStatus status={i.riskLevel} size="sm" />
                    </td>
                    <td className="p-3.5">
                      <BadgeStatus status={i.overallResult} size="sm" />
                    </td>
                    <td className="p-3.5 text-center">
                      {i.findings && i.findings.length > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-extrabold rounded-full">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          {i.findings.length} Temuan
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[10px] font-semibold">Nihil</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveInspectionDetail(i);
                        }}
                        className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold rounded-lg transition text-[11px] inline-flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Laporan QC</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onAssetFound={(scanned) => {
          if (isNewInspModalOpen) {
            handleAssetScanned(scanned);
          } else {
            handleAssetScanned(scanned);
            setIsNewInspModalOpen(true);
          }
        }}
      />

      {/* MODAL: Tambah Inspeksi QC Baru */}
      {isNewInspModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-5 text-xs max-h-[92vh] overflow-y-auto my-auto shadow-2xl border border-slate-100">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sky-600" />
                  <h3 className="font-extrabold text-slate-900 text-sm">Formulir Tambah Inspeksi QC & Findings Baru</h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Registrasi audit kelaikan operasional peralatan & fasilitas Bandara Kualanamu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewInspModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick QR Code Banner */}
            <div className="p-3.5 bg-gradient-to-r from-sky-900 via-slate-900 to-sky-950 text-white rounded-2xl border border-sky-700/50 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/30 shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-wider block">
                    Kamera HP / QR Tag Scanner
                  </span>
                  <h4 className="font-extrabold text-white text-xs">Scan Tag QR Aset Bandara</h4>
                  <p className="text-[10px] text-slate-300">Pindai kode QR fisik untuk terhubung langsung ke spesifikasi aset</p>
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

            <form onSubmit={handleSaveInspection} className="space-y-5">
              
              {/* SECTION 1: Asset & Inspector Details */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <Activity className="w-4 h-4 text-sky-600" />
                  1. Informasi Aset & Inspector
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700">Pilih Aset Diinspeksi *</label>
                      {isAssetFromQr && (
                        <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Scanned via QR
                        </span>
                      )}
                    </div>
                    <select
                      value={selectedAssetId}
                      onChange={e => {
                        setSelectedAssetId(e.target.value);
                        setIsAssetFromQr(false);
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

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nama Inspector QC *</label>
                    <input
                      type="text"
                      value={inspectorName}
                      onChange={e => setInspectorName(e.target.value)}
                      required
                      placeholder="Nama & Gelar Inspector..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                {/* Asset Preview Card */}
                {selectedAsset && (
                  <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-start justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      {selectedAsset.photoUrl ? (
                        <img
                          src={selectedAsset.photoUrl}
                          alt={selectedAsset.name}
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-sky-100 text-sky-700 font-bold flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-sky-700 text-xs">{selectedAsset.assetCode}</span>
                          <span className="text-[10px] text-slate-400 font-mono">({selectedAsset.serialNumber || 'SN-NA'})</span>
                        </div>
                        <h5 className="font-extrabold text-slate-900 text-xs">{selectedAsset.name}</h5>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          {selectedAsset.locationDetails?.terminal} - {selectedAsset.locationDetails?.area || selectedAsset.locationDetails?.building}
                        </p>
                      </div>
                    </div>
                    <BadgeStatus status={selectedAsset.condition} size="sm" />
                  </div>
                )}
              </div>

              {/* SECTION 2: Dynamic Checklists */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-sky-600" />
                    2. Checklist Item Pemeriksaan Kelaikan QC
                  </h4>
                  <span className="text-[10px] font-bold text-slate-500">
                    {checklists.length} Item Diperiksa
                  </span>
                </div>

                <div className="space-y-2.5">
                  {checklists.map((item, idx) => (
                    <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="font-bold text-slate-800 text-xs flex items-start gap-1.5">
                          <span className="text-sky-600 font-mono">{idx + 1}.</span>
                          <span>{item.itemText}</span>
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleChecklistResultChange(item.id, 'PASS')}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                              item.result === 'PASS' 
                                ? 'bg-emerald-600 text-white shadow-xs' 
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            PASS
                          </button>
                          <button
                            type="button"
                            onClick={() => handleChecklistResultChange(item.id, 'PASS WITH NOTE')}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                              item.result === 'PASS WITH NOTE' 
                                ? 'bg-amber-500 text-white shadow-xs' 
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            NOTE
                          </button>
                          <button
                            type="button"
                            onClick={() => handleChecklistResultChange(item.id, 'FAIL')}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                              item.result === 'FAIL' 
                                ? 'bg-rose-600 text-white shadow-xs' 
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            FAIL
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => handleRemoveCheckitem(item.id)}
                            className="p-1 text-slate-300 hover:text-rose-600 transition"
                            title="Hapus Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={item.notes || ''}
                        onChange={e => handleChecklistNoteChange(item.id, e.target.value)}
                        placeholder="Catatan nilai pengukuran atau parameter fisik..."
                        className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] outline-none focus:bg-white"
                      />
                    </div>
                  ))}
                </div>

                {/* Add Custom Checkitem */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newCustomCheckitem}
                    onChange={e => setNewCustomCheckitem(e.target.value)}
                    placeholder="Tambah item checklist kustom..."
                    className="flex-1 px-3 py-1.5 border border-slate-300 rounded-xl bg-white text-xs outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomCheckitem}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                  >
                    + Tambah Item
                  </button>
                </div>
              </div>

              {/* SECTION 3: Findings (Temuan Anomali/Kerusakan) */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    3. Temuan Kerusakan / Anomali (QC Findings)
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddFinding}
                    className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg text-[11px] transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Tambah Temuan
                  </button>
                </div>

                {findings.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic text-center py-2">
                    Belum ada temuan registered. Klik tombol "+ Tambah Temuan" jika menemukan kerusakan fisik atau penyimpangan standar.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {findings.map((f, idx) => (
                      <div key={f.id} className="bg-white p-3.5 rounded-xl border border-amber-200 space-y-2.5 relative">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="font-extrabold text-amber-800 text-xs">
                            Temuan #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFinding(f.id)}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          <div className="md:col-span-2">
                            <label className="block font-bold text-slate-700 text-[11px] mb-1">Deskripsi Temuan *</label>
                            <input
                              type="text"
                              value={f.description}
                              onChange={e => handleUpdateFinding(f.id, { description: e.target.value })}
                              placeholder="Penjelasan detail kerusakan atau kebocoran..."
                              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs outline-none"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-slate-700 text-[11px] mb-1">Tingkat Risiko</label>
                            <select
                              value={f.riskLevel}
                              onChange={e => handleUpdateFinding(f.id, { riskLevel: e.target.value as CriticalityLevel })}
                              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs outline-none bg-white font-bold"
                            >
                              <option value="LOW">LOW (Rendah)</option>
                              <option value="MEDIUM">MEDIUM (Sedang)</option>
                              <option value="HIGH">HIGH (Tinggi)</option>
                              <option value="CRITICAL">CRITICAL (Kritis)</option>
                            </select>
                          </div>

                          <div className="md:col-span-3">
                            <label className="block font-bold text-slate-700 text-[11px] mb-1">Rekomendasi / Tindakan Korektif</label>
                            <input
                              type="text"
                              value={f.recommendation}
                              onChange={e => handleUpdateFinding(f.id, { recommendation: e.target.value })}
                              placeholder="Langkah perbaikan yang disarankan..."
                              className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION 4: Final Assessment & Signoff */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <ShieldAlert className="w-4 h-4 text-sky-600" />
                  4. Hasil Akhir & Penandatanganan QC
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Hasil QC Keseluruhan *</label>
                    <select
                      value={overallResult}
                      onChange={e => setOverallResult(e.target.value as InspectionResultStatus)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-black text-xs outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="PASS">PASS (Lulus Kelaikan)</option>
                      <option value="PASS WITH NOTE">PASS WITH NOTE (Lulus dengan Catatan)</option>
                      <option value="FAIL">FAIL (Gagal / Tidak Laik Operasi)</option>
                      <option value="NOT APPLICABLE">NOT APPLICABLE (N/A)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tingkat Risiko Akhir *</label>
                    <select
                      value={riskLevel}
                      onChange={e => setRiskLevel(e.target.value as CriticalityLevel)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-black text-xs outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="LOW">LOW (Aman)</option>
                      <option value="MEDIUM">MEDIUM (Perlu Pemantauan)</option>
                      <option value="HIGH">HIGH (Bahaya)</option>
                      <option value="CRITICAL">CRITICAL (Sangat Kritis)</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Catatan Ringkasan & Rekomendasi Akhir</label>
                    <textarea
                      value={summaryRecommendations}
                      onChange={e => setSummaryRecommendations(e.target.value)}
                      rows={2}
                      placeholder="Kesimpulan hasil pemeriksaan fisik & fungsi operasional..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-medium text-xs outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">URL / Bukti Foto Inspeksi</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={photoEvidenceUrl}
                        onChange={e => setPhotoEvidenceUrl(e.target.value)}
                        placeholder="https://... URL foto bukti fisik inspeksi"
                        className="flex-1 px-3 py-1.5 border border-slate-300 rounded-xl bg-white text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => selectedAsset && setPhotoEvidenceUrl(selectedAsset.photoUrl)}
                        className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
                      >
                        Gunakan Foto Aset
                      </button>
                    </div>
                  </div>
                </div>

                {/* Auto Work Order Option for FAIL */}
                {overallResult === 'FAIL' && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Wrench className="w-5 h-5 text-rose-600 shrink-0" />
                      <div>
                        <h5 className="font-extrabold text-rose-900 text-xs">Penerbitan Work Order Perbaikan Otomatis</h5>
                        <p className="text-[10px] text-rose-700">Sistem akan langsung menerbitkan tiket Work Order darurat untuk teknisi.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input 
                        type="checkbox" 
                        checked={autoCreateWorkOrder} 
                        onChange={e => setAutoCreateWorkOrder(e.target.checked)} 
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
                    </label>
                  </div>
                )}

                {/* Digital Signature */}
                <div className="pt-2">
                  <DigitalSignature
                    label="Tanda Tangan QC Inspector"
                    signatoryName={inspectorName || 'Inspector QC KNO'}
                    onSave={(sigDataUrl) => setInspectorSignature(sigDataUrl)}
                    existingSignature={inspectorSignature}
                  />
                </div>
              </div>

              {/* Form Footer Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewInspModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl font-bold hover:bg-slate-100 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-extrabold rounded-xl shadow-sm transition cursor-pointer flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Simpan & Terbitkan Laporan QC</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Detail Laporan Inspeksi & Findings */}
      {activeInspectionDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5 text-xs max-h-[92vh] overflow-y-auto my-auto shadow-2xl border border-slate-100">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-sky-700 text-sm">{activeInspectionDetail.inspectionNumber}</span>
                  <BadgeStatus status={activeInspectionDetail.overallResult} size="sm" />
                  <BadgeStatus status={activeInspectionDetail.riskLevel} size="sm" />
                </div>
                <h3 className="font-extrabold text-slate-900 text-sm mt-1">{activeInspectionDetail.assetName}</h3>
                <p className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                  <span>Inspector: <strong>{activeInspectionDetail.inspectorName}</strong></span>
                  <span>•</span>
                  <span>Tanggal: <strong>{activeInspectionDetail.date}</strong></span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveInspectionDetail(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Asset & Location Info Card */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono block font-bold">Kode Aset & Lokasi:</span>
                <span className="font-mono font-black text-sky-800 text-xs">{activeInspectionDetail.assetCode}</span>
                <p className="font-bold text-slate-700 text-xs flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  {activeInspectionDetail.location}
                </p>
              </div>

              {activeInspectionDetail.photoEvidenceUrl && (
                <img
                  src={activeInspectionDetail.photoEvidenceUrl}
                  alt="Bukti Inspeksi"
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
            </div>

            {/* Checklists Detail */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 border-b border-slate-100 pb-1">
                <CheckSquare className="w-4 h-4 text-sky-600" />
                Hasil Pemeriksaan Checklist ({activeInspectionDetail.checklists?.length || 0} Item)
              </h4>

              <div className="space-y-1.5">
                {activeInspectionDetail.checklists?.map((ck, idx) => (
                  <div key={ck.id || idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-800 text-xs">{ck.itemText}</span>
                      {ck.notes && <p className="text-[11px] text-slate-500 italic mt-0.5">{ck.notes}</p>}
                    </div>
                    <BadgeStatus status={ck.result} size="sm" />
                  </div>
                ))}
              </div>
            </div>

            {/* Findings Detail */}
            {activeInspectionDetail.findings && activeInspectionDetail.findings.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5 border-b border-slate-100 pb-1 text-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Daftar Temuan (Findings - {activeInspectionDetail.findings.length} Item)
                </h4>

                <div className="space-y-2">
                  {activeInspectionDetail.findings.map((f, idx) => (
                    <div key={f.id || idx} className="bg-amber-50/60 p-3 rounded-xl border border-amber-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-amber-900">Temuan #{idx + 1}</span>
                        <BadgeStatus status={f.riskLevel} size="sm" />
                      </div>
                      <p className="font-bold text-slate-800">{f.description}</p>
                      {f.recommendation && (
                        <p className="text-[11px] text-slate-600">
                          <strong>Rekomendasi:</strong> {f.recommendation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            <div className="bg-sky-50 p-3.5 rounded-xl border border-sky-200">
              <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider block mb-1">Rekomendasi Inspector:</span>
              <p className="font-medium text-slate-800 text-xs leading-relaxed">
                {activeInspectionDetail.recommendations || 'Hasil inspeksi kelaikan operasional.'}
              </p>
            </div>

            {/* Inspector Signature Display */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">QC Inspector Signoff:</span>
                <span className="font-extrabold text-slate-800 text-xs">{activeInspectionDetail.inspectorName}</span>
              </div>
              {activeInspectionDetail.inspectorSignature && activeInspectionDetail.inspectorSignature.startsWith('data:image') ? (
                <img src={activeInspectionDetail.inspectorSignature} alt="Tanda Tangan" className="h-10 object-contain" />
              ) : (
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-bold">
                  {activeInspectionDetail.inspectorSignature || 'Verified Signature'}
                </span>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-3 flex items-center justify-between border-t border-slate-100">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Cetak Laporan
              </button>

              <div className="flex items-center gap-2">
                {activeInspectionDetail.overallResult === 'FAIL' && (
                  <a
                    href="#/work-orders?action=new"
                    onClick={() => setActiveInspectionDetail(null)}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-xl flex items-center gap-1.5 shadow-xs transition"
                  >
                    <Wrench className="w-4 h-4" /> Buat Tiket WO Repair
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveInspectionDetail(null)}
                  className="px-4 py-2 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-700 transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

