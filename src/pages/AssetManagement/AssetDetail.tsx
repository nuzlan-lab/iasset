import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, QrCode, Wrench, ShieldCheck, RefreshCw, 
  MapPin, FileText, Calendar, DollarSign, UserCheck, 
  ArrowLeftRight, Trash2, Camera, Download, AlertTriangle, CheckCircle2 
} from 'lucide-react';
import { api } from '../../services/api';
import { Asset, WorkOrder, Inspection, AssetTransfer } from '../../types';
import { BadgeStatus } from '../../components/common/BadgeStatus';
import { QrScannerModal } from '../../components/common/QrScannerModal';
import { PrintableQrLabelModal } from '../../components/common/PrintableQrLabelModal';

interface AssetDetailProps {
  assetId: string;
  onBack: () => void;
}

export const AssetDetail: React.FC<AssetDetailProps> = ({ assetId, onBack }) => {
  const [asset, setAsset] = useState<Asset | null>(null);
  const [activeTab, setActiveTab] = useState<number>(1);
  const [isQrOpen, setIsQrOpen] = useState(false);

  useEffect(() => {
    const found = api.getAssetById(assetId);
    if (found) setAsset(found);
  }, [assetId]);

  if (!asset) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h3 className="font-bold text-slate-900 text-base">Aset Tidak Ditemukan</h3>
        <p className="text-xs text-slate-500">ID Aset "{assetId}" tidak terdaftar di database Bandara KNO.</p>
        <button onClick={onBack} className="px-4 py-2 bg-sky-600 text-white text-xs font-bold rounded-xl">
          Kembali ke Daftar Aset
        </button>
      </div>
    );
  }

  // Fetch related records
  const workOrders = api.getWorkOrders().filter(w => w.assetId === asset.id || w.assetCode === asset.assetCode);
  const inspections = api.getInspections().filter(i => i.assetId === asset.id || i.assetCode === asset.assetCode);
  const transfers = api.getTransfers().filter(t => t.assetId === asset.id);

  const tabs = [
    { id: 1, name: '1. Registration & Specs', icon: FileText },
    { id: 2, name: '2. Assignment & Person', icon: UserCheck },
    { id: 3, name: '3. Location & Zone Tree', icon: MapPin },
    { id: 4, name: '4. Operational Status', icon: RefreshCw },
    { id: 5, name: '5. Inspection History', icon: ShieldCheck },
    { id: 6, name: '6. Maintenance Schedule', icon: Calendar },
    { id: 7, name: '7. Transfer History', icon: ArrowLeftRight },
    { id: 8, name: '8. Repair & Work Orders', icon: Wrench },
    { id: 9, name: '9. QC & Findings', icon: ShieldCheck },
    { id: 10, name: '10. Depreciation Math', icon: DollarSign },
    { id: 11, name: '11. Disposal & Archive', icon: Trash2 },
    { id: 12, name: '12. Documents & Photos', icon: Camera }
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Banner Bar */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Registry
          </button>

          <button
            onClick={() => setIsQrOpen(true)}
            className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition"
          >
            <QrCode className="w-4 h-4" /> Cetak Tag QR Aset
          </button>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-sky-900 text-sky-300 px-2.5 py-1 rounded-lg border border-sky-700">
                {asset.assetCode}
              </span>
              <span className="text-xs text-slate-400 font-mono">SN: {asset.serialNumber}</span>
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1">{asset.name}</h2>
            <p className="text-xs text-slate-300">
              {asset.category} • {asset.subCategory} | Lokasi: {asset.locationDetails.terminal} ({asset.locationDetails.zone})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <BadgeStatus status={asset.status} size="lg" />
            <BadgeStatus status={asset.condition} size="lg" />
            <BadgeStatus status={asset.criticality} size="lg" />
          </div>
        </div>
      </div>

      {/* 12-Stage Lifecycle Tabs Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-2 overflow-x-auto custom-scrollbar">
        <div className="flex gap-1 min-w-max">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition ${
                  activeTab === t.id
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Container */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        
        {/* TAB 1: REGISTRATION & SPECS */}
        {activeTab === 1 && (
          <div className="space-y-6">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              1. Spesifikasi Registrasi & Pembelian Aset
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="space-y-3">
                <div><span className="text-slate-400 block font-semibold">Kode Aset (KNO ID)</span><p className="font-mono font-bold text-slate-900 text-sm">{asset.assetCode}</p></div>
                <div><span className="text-slate-400 block font-semibold">Serial Number</span><p className="font-mono text-slate-800">{asset.serialNumber}</p></div>
                <div><span className="text-slate-400 block font-semibold">Brand / Merk</span><p className="font-bold text-slate-800">{asset.brand}</p></div>
                <div><span className="text-slate-400 block font-semibold">Model / Tipe</span><p className="font-bold text-slate-800">{asset.model}</p></div>
              </div>

              <div className="space-y-3">
                <div><span className="text-slate-400 block font-semibold">Produsen / Manufacturer</span><p className="font-bold text-slate-800">{asset.manufacturer}</p></div>
                <div><span className="text-slate-400 block font-semibold">Tahun Pengadaan</span><p className="font-bold text-slate-800">{asset.year}</p></div>
                <div><span className="text-slate-400 block font-semibold">Tanggal Pembelian</span><p className="font-bold text-slate-800">{asset.purchaseDate}</p></div>
                <div><span className="text-slate-400 block font-semibold">Masa Garansi Vendor</span><p className="font-bold text-slate-800">{asset.warrantyYears} Tahun (Berakhir: {asset.warrantyExpiry})</p></div>
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div><span className="text-slate-400 block font-semibold">Harga Pembelian Awal</span><p className="font-mono font-bold text-slate-900 text-sm">IDR {asset.purchasePrice.toLocaleString()}</p></div>
                <div><span className="text-slate-400 block font-semibold">Nilai Aset Terbuku Saat Ini</span><p className="font-mono font-bold text-emerald-700 text-sm">IDR {asset.currentValue.toLocaleString()}</p></div>
                <div><span className="text-slate-400 block font-semibold">Vendor Reseller / Kontraktor</span><p className="font-bold text-sky-700">{asset.vendorName}</p></div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ASSIGNMENT & RESPONSIBLE PERSON */}
        {activeTab === 2 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              2. Penanggung Jawab & Unit Kerja
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-slate-400 font-bold block uppercase">Penanggung Jawab Utama</span>
                <p className="font-extrabold text-slate-900 text-sm">{asset.responsiblePerson}</p>
                <p className="text-slate-600">{asset.responsibleUserEmail || 'teknisi@kualanamu.co.id'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-slate-400 font-bold block uppercase">Departemen & Divisi</span>
                <p className="font-bold text-slate-900">{asset.department}</p>
                <p className="text-slate-600">{asset.division}</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LOCATION & ZONE TREE */}
        {activeTab === 3 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              3. Hierarki Lokasi & Zona Bandara Kualanamu
            </h3>
            <div className="p-5 bg-sky-50/50 rounded-2xl border border-sky-200 text-xs space-y-3">
              <div className="flex items-center gap-2 text-sky-900 font-bold">
                <MapPin className="w-4 h-4 text-sky-600" /> {asset.locationDetails.airport}
              </div>
              <div className="pl-6 space-y-1 text-slate-700 font-medium">
                <p>→ Terminal: <strong>{asset.locationDetails.terminal}</strong></p>
                <p>→ Gedung: <strong>{asset.locationDetails.building || 'Main Building'}</strong></p>
                <p>→ Lantai: <strong>{asset.locationDetails.floor || 'Level 1'}</strong></p>
                <p>→ Area: <strong>{asset.locationDetails.area || 'Area Publik'}</strong></p>
                <p>→ Spesifik Equipment: <strong className="text-sky-700">{asset.locationDetails.equipmentLocation || 'N/A'}</strong></p>
                <p>→ Zona Keamanan: <span className="px-2 py-0.5 bg-sky-200 text-sky-900 font-extrabold rounded">{asset.locationDetails.zone}</span></p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: OPERATIONAL STATUS */}
        {activeTab === 4 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              4. Status Operasional & Indikator Running Hours
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold block uppercase">Status Operasional</span>
                <p className="font-extrabold text-emerald-700 text-base mt-1">{asset.operationalStatus}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold block uppercase">Total Running Hours</span>
                <p className="font-extrabold font-mono text-slate-900 text-base mt-1">{asset.runningHours || 12400} Jam</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold block uppercase">Beban Pemakaian</span>
                <p className="font-extrabold text-sky-700 text-base mt-1">Standar Operasional 24/7</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: INSPECTION HISTORY */}
        {activeTab === 5 && (
          <div className="space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              5. Histori Inspeksi QC Aset
            </h3>
            {inspections.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">Belum ada catatan inspeksi khusus untuk aset ini.</p>
            ) : (
              <div className="space-y-3">
                {inspections.map((i) => (
                  <div key={i.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-slate-900">{i.inspectionNumber}</span>
                      <BadgeStatus status={i.overallResult} size="sm" />
                    </div>
                    <p className="text-slate-600">Inspector: <strong>{i.inspectorName}</strong> ({i.date})</p>
                    <p className="text-slate-700 italic">"{i.recommendations}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: MAINTENANCE SCHEDULE */}
        {activeTab === 6 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              6. Jadwal Preventive Maintenance (PM)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold uppercase">Frekuensi PM</span>
                <p className="font-extrabold text-slate-900 text-sm mt-1">{asset.maintenanceScheduleType}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-bold uppercase">PM Terakhir Terlaksana</span>
                <p className="font-extrabold text-slate-900 text-sm mt-1">{asset.lastMaintenanceDate}</p>
              </div>
              <div className="p-4 bg-sky-50 rounded-xl border border-sky-200">
                <span className="text-sky-700 font-bold uppercase">PM Selanjutnya Jatuh Tempo</span>
                <p className="font-extrabold text-sky-900 text-sm mt-1">{asset.nextMaintenanceDate}</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: TRANSFER HISTORY */}
        {activeTab === 7 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              7. Histori Perpindahan & Mutasi Lokasi
            </h3>
            {transfers.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">Aset belum pernah dipindahkan ke lokasi lain.</p>
            ) : (
              transfers.map(t => (
                <div key={t.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>{t.fromLocation} → {t.toLocation}</span>
                    <span className="text-sky-600">{t.transferDate}</span>
                  </div>
                  <p className="text-slate-500">Pemohon: {t.requestedBy} | Status: {t.status}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 8: REPAIR / WORK ORDERS */}
        {activeTab === 8 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              8. Histori Perbaikan & Tiket Work Order
            </h3>
            {workOrders.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">Belum ada riwayat kerusakan / work order.</p>
            ) : (
              workOrders.map(w => (
                <div key={w.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono font-bold text-slate-900">{w.workOrderNumber}</span>
                      <p className="font-bold text-slate-800 mt-1">{w.problemDescription}</p>
                    </div>
                    <BadgeStatus status={w.status} size="sm" />
                  </div>
                  <p className="text-slate-600">Teknisi: {w.technicianName} | Biaya Total: IDR {w.totalCost.toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 9: QUALITY CONTROL & FINDINGS */}
        {activeTab === 9 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              9. Temuan Quality Control & Verifikasi
            </h3>
            <p className="text-slate-600">Pemeriksaan kualitas dilakukan secara rutin oleh tim QC / Inspector Bandara Kualanamu.</p>
          </div>
        )}

        {/* TAB 10: DEPRECIATION */}
        {activeTab === 10 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              10. Kalkulasi Depresiasi & Penyusutan Nilai Aset
            </h3>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <p>Metode Depresiasi: <strong>Garis Lurus (Straight-Line Method)</strong></p>
              <p>Masa Manfaat: <strong>{asset.depreciationYears || 10} Tahun</strong></p>
              <p>Akumulasi Penyusutan: <strong className="text-rose-700">IDR {(asset.accumulatedDepreciation || 0).toLocaleString()}</strong></p>
            </div>
          </div>
        )}

        {/* TAB 11: DISPOSAL & ARCHIVE */}
        {activeTab === 11 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              11. Usulan Penghapusan (Disposal) & Arsip
            </h3>
            <p className="text-slate-600">Status Aset: <strong>{asset.status}</strong></p>
          </div>
        )}

        {/* TAB 12: DOCUMENTS & PHOTOS */}
        {activeTab === 12 && (
          <div className="space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide border-b border-slate-200 pb-2">
              12. Foto Fisik & Lampiran Dokumen SOP
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="font-bold text-slate-700 block mb-2">Foto Fisik Aset:</span>
                <img src={asset.photoUrl} alt={asset.name} className="w-full h-48 object-cover rounded-xl border border-slate-200" />
              </div>

              <div>
                <span className="font-bold text-slate-700 block mb-2">Dokumen Terkait:</span>
                <div className="space-y-2">
                  {asset.documents?.map((doc) => (
                    <div key={doc.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">{doc.title}</p>
                        <p className="text-[10px] text-slate-500">{doc.type} • Uploaded {doc.uploadedAt}</p>
                      </div>
                      <button className="p-1.5 text-sky-600 hover:bg-sky-100 rounded-lg">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* QR Code Printable Label Modal */}
      {isQrOpen && asset && (
        <PrintableQrLabelModal
          isOpen={true}
          onClose={() => setIsQrOpen(false)}
          asset={asset}
        />
      )}

    </div>
  );
};
