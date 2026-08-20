import React, { useState } from 'react';
import { Package, Plus, AlertTriangle, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { api } from '../../services/api';
import { SparePart } from '../../types';

export const SparePartList: React.FC = () => {
  const [parts, setParts] = useState<SparePart[]>(() => api.getSpareParts());

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-sky-600" />
            <h2 className="text-lg font-black text-slate-900">Manajemen Inventaris Spare Part KNO</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Monitoring stok suku cadang, batas minimum re-order, mutasi keluar masuk, dan lokasi rak gudang.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="p-3.5">Kode Part</th>
                <th className="p-3.5">Nama Suku Cadang</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5">Lokasi Rak Gudang</th>
                <th className="p-3.5 text-center">Jumlah Stok</th>
                <th className="p-3.5 text-right">Harga Satuan</th>
                <th className="p-3.5">Status Stok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {parts.map((p) => {
                const isLow = p.quantity <= p.minStock;
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition">
                    <td className="p-3.5 font-mono font-bold text-sky-700">{p.partCode}</td>
                    <td className="p-3.5 font-bold text-slate-900">{p.name}</td>
                    <td className="p-3.5 text-slate-700">{p.category}</td>
                    <td className="p-3.5 font-mono text-slate-600">{p.warehouseLocation}</td>
                    <td className="p-3.5 text-center font-bold text-slate-900 text-sm">
                      {p.quantity} {p.unit}
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-slate-900">
                      IDR {p.unitPrice.toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      {isLow ? (
                        <span className="px-2.5 py-1 bg-rose-100 text-rose-800 font-extrabold text-[10px] rounded-md flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3" /> RE-ORDER NEEDED
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-extrabold text-[10px] rounded-md w-fit inline-block">
                          STOCK NORMAL
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
