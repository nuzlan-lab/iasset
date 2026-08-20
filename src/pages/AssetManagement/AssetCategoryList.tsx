import React, { useState } from 'react';
import { Layers, Plus, Trash2, X, ShieldAlert, Tag, Check, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { AssetCategory } from '../../types';
import { useAuth } from '../../context/AuthContext';

export const AssetCategoryList: React.FC = () => {
  const { activeRole, user } = useAuth();
  const [categories, setCategories] = useState<AssetCategory[]>(() => api.getCategories());
  const [newCatName, setNewCatName] = useState('');
  const [newCatCode, setNewCatCode] = useState('');
  const [newSubInputs, setNewSubInputs] = useState<{ [catId: string]: string }>({});

  const isSuperAdmin = activeRole === 'SUPER ADMIN' || user?.role === 'SUPER ADMIN' || activeRole === 'ASSET ADMIN';

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    api.saveCategory({
      name: newCatName.trim(),
      code: newCatCode.trim().toUpperCase() || `CAT-${Date.now().toString().slice(-3)}`,
      description: 'Kategori Aset Operasional Bandara Kualanamu.',
      subCategories: ['General']
    });

    setCategories(api.getCategories());
    setNewCatName('');
    setNewCatCode('');
  };

  const handleDeleteCategory = (cat: AssetCategory) => {
    if (!isSuperAdmin) {
      alert('Hanya Super Admin yang berwenang menghapus kategori aset.');
      return;
    }
    if (window.confirm(`Apakah Anda yakin ingin menghapus Kategori "${cat.name}" (${cat.code}) beserta seluruh Sub-Kategorinya?`)) {
      api.deleteCategory(cat.id);
      setCategories(api.getCategories());
    }
  };

  const handleDeleteSubCategory = (catId: string, catName: string, subName: string) => {
    if (!isSuperAdmin) {
      alert('Hanya Super Admin yang berwenang menghapus sub-kategori aset.');
      return;
    }
    if (window.confirm(`Hapus sub-kategori "${subName}" dari Kategori "${catName}"?`)) {
      api.deleteSubCategory(catId, subName);
      setCategories(api.getCategories());
    }
  };

  const handleAddSubCategory = (catId: string) => {
    const subName = newSubInputs[catId]?.trim();
    if (!subName) return;

    api.addSubCategory(catId, subName);
    setCategories(api.getCategories());
    setNewSubInputs(prev => ({ ...prev, [catId]: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-6 h-6 text-sky-600" />
            <h2 className="text-lg font-black text-slate-900">Kategori & Sub-Kategori Aset Bandara KNO</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pengelompokan sistematis aset operasional (BHS, PBB, AGL, HVAC, AVSEC, ITEL, GSE, POW, dll).
          </p>
        </div>
        {isSuperAdmin ? (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 text-xs px-3 py-1.5 rounded-xl border border-emerald-200 font-medium">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Wewenang Hapus Kategori Aktif (<strong>{activeRole}</strong>)</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-amber-50 text-amber-800 text-xs px-3 py-1.5 rounded-xl border border-amber-200 font-medium">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Penghapusan Kategori & Sub Khusus Role <strong>Super Admin</strong></span>
          </div>
        )}
      </div>

      {/* Add New Category Form */}
      <form onSubmit={handleAddCategory} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-3 text-xs items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block font-bold text-slate-700 mb-1">Nama Kategori Baru *</label>
          <input
            type="text"
            required
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            placeholder="e.g. Fire Fighting & Life Safety"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <div className="w-36">
          <label className="block font-bold text-slate-700 mb-1">Kode Singkatan</label>
          <input
            type="text"
            value={newCatCode}
            onChange={e => setNewCatCode(e.target.value)}
            placeholder="e.g. FLS"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none uppercase font-mono focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Kategori
        </button>
      </form>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((c) => (
          <div key={c.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-xs bg-sky-100 text-sky-900 px-2 py-0.5 rounded">
                    {c.code}
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-sm mt-1">{c.name}</h3>
                </div>
                {isSuperAdmin && (
                  <button
                    onClick={() => handleDeleteCategory(c)}
                    title="Hapus Kategori ini"
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {c.description || 'Kategori Aset Operasional Bandara Kualanamu.'}
              </p>

              {/* Sub Categories List */}
              <div className="pt-3 border-t border-slate-100 text-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-500 text-[10px] uppercase block">
                    Sub-Kategori Terdaftar ({c.subCategories.length}):
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {c.subCategories.map((s, idx) => (
                    <span 
                      key={idx} 
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold rounded-lg text-[11px] group border border-slate-200/60"
                    >
                      <Tag className="w-3 h-3 text-slate-400" />
                      <span>{s}</span>
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSubCategory(c.id, c.name, s)}
                          title={`Hapus Sub-Kategori ${s}`}
                          className="text-slate-400 hover:text-rose-600 p-0.5 rounded hover:bg-slate-200 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                  {c.subCategories.length === 0 && (
                    <span className="text-[11px] text-slate-400 italic">Belum ada sub-kategori.</span>
                  )}
                </div>

                {/* Add Sub-category Input */}
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={newSubInputs[c.id] || ''}
                    onChange={(e) => setNewSubInputs(prev => ({ ...prev, [c.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubCategory(c.id);
                      }
                    }}
                    placeholder="Tambah Sub-Kategori..."
                    className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSubCategory(c.id)}
                    className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
