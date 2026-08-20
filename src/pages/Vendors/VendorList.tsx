import React, { useState } from 'react';
import { 
  Building2, Star, Phone, Mail, FileCheck, Plus, Search, 
  Edit3, Trash2, X, CheckCircle, ShieldCheck, MapPin, UserCheck, 
  Layers, AlertTriangle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../../services/api';
import { Vendor } from '../../types';
import { useAuth } from '../../context/AuthContext';

const VENDOR_CATEGORIES = [
  'Baggage Handling & Airport Systems',
  'Passenger Boarding Bridge & GSE',
  'HVAC & Central Air Conditioning',
  'Airfield Ground Lighting & Electrical',
  'Aviation Security Equipment',
  'Vertical Transport & Escalators',
  'IT, Telecom & FIDS',
  'Air Navigation & CNS',
  'Ground Support Equipment (GSE)',
  'Power & Utility Substation',
  'General Equipment & Maintenance'
];

export const VendorList: React.FC = () => {
  const { user, activeRole } = useAuth();
  const isAssetAdmin = activeRole === 'ASSET ADMIN' || activeRole === 'SUPER ADMIN' || user?.role === 'ASSET ADMIN' || user?.role === 'SUPER ADMIN';

  const [vendors, setVendors] = useState<Vendor[]>(() => api.getVendors());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: VENDOR_CATEGORIES[0],
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    rating: 4.5,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    activeContractsCount: 1,
    contractEnd: '2027-12-31'
  });

  const refreshVendors = () => {
    setVendors(api.getVendors());
  };

  const handleOpenCreateModal = () => {
    setEditingVendor(null);
    setFormData({
      code: `VND-KNO-${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      category: VENDOR_CATEGORIES[0],
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      rating: 4.8,
      status: 'ACTIVE',
      activeContractsCount: 1,
      contractEnd: '2027-12-31'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setFormData({
      code: vendor.code,
      name: vendor.name,
      category: vendor.category || VENDOR_CATEGORIES[0],
      contactPerson: vendor.contactPerson,
      phone: vendor.phone,
      email: vendor.email,
      address: vendor.address,
      rating: vendor.rating || 4.5,
      status: vendor.status || 'ACTIVE',
      activeContractsCount: vendor.activeContractsCount || 1,
      contractEnd: vendor.contractEnd || '2027-12-31'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const payload: Partial<Vendor> = {
      ...(editingVendor ? { id: editingVendor.id } : {}),
      code: formData.code.trim() || `VND-KNO-${Date.now().toString().slice(-4)}`,
      name: formData.name.trim(),
      category: formData.category,
      contactPerson: formData.contactPerson.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      rating: Number(formData.rating) || 4.5,
      status: formData.status,
      activeContractsCount: Number(formData.activeContractsCount) || 1,
      contractEnd: formData.contractEnd
    };

    const saved = api.saveVendor(payload);

    api.addAuditLog(
      activeRole || 'ASSET ADMIN',
      editingVendor ? 'UPDATE' : 'CREATE',
      'Vendor Directory',
      saved.id,
      saved.name,
      editingVendor ? editingVendor.status : '',
      saved.status,
      user?.name
    );

    refreshVendors();
    setIsModalOpen(false);
    setSuccessMsg(editingVendor ? `Vendor "${saved.name}" berhasil diperbarui.` : `Vendor baru "${saved.name}" berhasil ditambahkan!`);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleDeleteVendor = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus vendor "${name}" dari direktori?`)) {
      api.deleteVendor(id);
      api.addAuditLog(
        activeRole || 'ASSET ADMIN',
        'DELETE',
        'Vendor Directory',
        id,
        name,
        'ACTIVE',
        'DELETED',
        user?.name
      );
      refreshVendors();
      setSuccessMsg(`Vendor "${name}" telah dihapus.`);
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  // Filter logic
  const filteredVendors = vendors.filter((v) => {
    const matchesSearch = 
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || v.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* SUCCESS NOTIFICATION TOAST */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-2xl flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* HEADER PAGE */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 leading-tight">Direktori Vendor & Kontraktor Pemeliharaan KNO</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar mitra penyedia aset, garansi, kontrak maintenance, dan penilaian KPI kinerja vendor bandara.
              </p>
            </div>
          </div>
        </div>

        {/* Permission Badge & Action Button for Asset Admin */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5 w-full md:w-auto">
          {isAssetAdmin ? (
            <>
              <div className="flex items-center gap-1.5 bg-sky-50 text-sky-800 text-[11px] font-bold px-3 py-1.5 rounded-xl border border-sky-200">
                <ShieldCheck className="w-4 h-4 text-sky-600" />
                <span>Wewenang Input: {activeRole}</span>
              </div>
              <button
                onClick={handleOpenCreateModal}
                className="w-full sm:w-auto px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Tambah Vendor / Kontraktor Baru
              </button>
            </>
          ) : (
            <div className="text-[11px] text-slate-400 italic bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              Role {activeRole}: Mode Lihat Saja (Input vendor khusus Asset Admin / Super Admin)
            </div>
          )}
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari Vendor, Kode, atau Contact Person..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-sky-500 focus:ring-1 focus:ring-sky-500 outline-none font-medium bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Kategori:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none font-semibold text-slate-700 bg-white"
          >
            <option value="ALL">Semua Kategori Vendor ({vendors.length})</option>
            {VENDOR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* VENDOR CARDS GRID */}
      {filteredVendors.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-slate-800 text-sm">Vendor Tidak Ditemukan</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Tidak ada data vendor yang sesuai dengan pencarian "{searchQuery}".
          </p>
          {isAssetAdmin && (
            <button
              onClick={handleOpenCreateModal}
              className="px-4 py-2 bg-sky-600 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 hover:bg-sky-700 transition"
            >
              <Plus className="w-4 h-4" /> Tambah Vendor Sekarang
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVendors.map((v) => (
            <div 
              key={v.id} 
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                
                {/* Card Top Info */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                        {v.code}
                      </span>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        v.status === 'ACTIVE' 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        {v.status === 'ACTIVE' ? 'KONTRAK AKTIF' : 'NONAKTIF'}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-sm mt-1.5 leading-snug group-hover:text-sky-700 transition">
                      {v.name}
                    </h3>
                    <p className="text-xs text-sky-700 font-semibold flex items-center gap-1 mt-0.5">
                      <Layers className="w-3 h-3 text-sky-500" /> {v.category}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-50 text-amber-900 font-black text-xs px-2.5 py-1 rounded-xl border border-amber-200 shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {v.rating?.toFixed(1) || '4.5'}
                  </div>
                </div>

                {/* Card Contact Details */}
                <div className="space-y-1.5 text-xs text-slate-600 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2 font-medium">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" /> 
                    <span>PIC: <strong className="text-slate-800">{v.contactPerson || '-'}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 font-medium">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /> 
                    <span>{v.phone || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 font-medium truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> 
                    <span className="truncate">{v.email || '-'}</span>
                  </div>
                  {v.address && (
                    <div className="flex items-start gap-2 font-medium text-slate-500 pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" /> 
                      <span className="line-clamp-2 text-[11px]">{v.address}</span>
                    </div>
                  )}
                </div>

              </div>

              {/* Card Footer Contracts & Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                  <FileCheck className="w-3.5 h-3.5 text-sky-600" /> 
                  <span>Kontrak: <strong className="text-slate-900">{v.contractEnd || '2027-12-31'}</strong></span>
                </div>

                {/* Edit / Delete Buttons for Asset Admin */}
                {isAssetAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(v)}
                      className="p-1.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition cursor-pointer"
                      title="Edit Vendor"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteVendor(v.id, v.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                      title="Hapus Vendor"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* MODAL INPUT / EDIT VENDOR */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden my-auto"
            >
              {/* Modal Header */}
              <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base tracking-wide">
                      {editingVendor ? 'Edit Data Vendor / Kontraktor' : 'Input Vendor / Kontraktor Baru'}
                    </h3>
                    <p className="text-xs text-slate-300">Form Pendaftaran Mitra Kerja Bandara KNO (Asset Admin)</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar text-xs">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Kode Vendor */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Kode Vendor / Registrasi <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      placeholder="Misal: VND-KNO-008"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-mono font-bold focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                    />
                  </div>

                  {/* Kategori */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Kategori Spesialisasi <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-semibold focus:border-sky-500 focus:ring-1 focus:ring-sky-500 bg-white"
                    >
                      {VENDOR_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Nama Perusahaan */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Perusahaan / Kontraktor <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Misal: PT Bukaka Teknik Utama Tbk"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl outline-none font-bold text-slate-900 focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Contact Person */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Contact Person (PIC) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      placeholder="Nama Lengkap & Gelar PIC"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-medium focus:border-sky-500"
                    />
                  </div>

                  {/* Telepon */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Nomor Telepon / WA <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+62 812-xxxx-xxxx"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-medium focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Email Resmi Perusahaan
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="service@vendor.co.id"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-medium focus:border-sky-500"
                    />
                  </div>

                  {/* Masa Berlaku Kontrak */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Masa Berlaku Kontrak s/d
                    </label>
                    <input
                      type="date"
                      value={formData.contractEnd}
                      onChange={(e) => setFormData({ ...formData, contractEnd: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-bold text-slate-800 focus:border-sky-500 bg-white"
                    />
                  </div>
                </div>

                {/* Alamat Kantor */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Alamat Lengkap Kantor / Workshop
                  </label>
                  <textarea
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Jl. Airport Boulevard, Medan / Jakarta..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-medium text-slate-800 focus:border-sky-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                  {/* Rating KPI */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Rating KPI Kinerja (1 - 5)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="5.0"
                      value={formData.rating}
                      onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 4.5 })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-bold focus:border-sky-500"
                    />
                  </div>

                  {/* Jumlah Kontrak */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Jumlah Kontrak Aktif
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.activeContractsCount}
                      onChange={(e) => setFormData({ ...formData, activeContractsCount: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-bold focus:border-sky-500"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Status Vendor
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-extrabold focus:border-sky-500 bg-white"
                    >
                      <option value="ACTIVE">KONTRAK AKTIF</option>
                      <option value="INACTIVE">NONAKTIF / EXPIRED</option>
                    </select>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{editingVendor ? 'Simpan Perubahan' : 'Daftarkan Vendor'}</span>
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
