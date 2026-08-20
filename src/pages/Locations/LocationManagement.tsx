import React, { useState } from 'react';
import { MapPin, Plus, Shield, Building, Compass } from 'lucide-react';
import { api } from '../../services/api';
import { LocationItem, ZoneType } from '../../types';

export const LocationManagement: React.FC = () => {
  const [locations, setLocations] = useState<LocationItem[]>(() => api.getLocations());
  const [newTerminal, setNewTerminal] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newZone, setNewZone] = useState<ZoneType>('Landside');

  const zones: ZoneType[] = [
    'Terminal', 'Landside', 'Airside', 'Apron', 
    'Runway', 'Taxiway', 'Cargo', 'Parking', 
    'Office', 'Utility', 'IT Room', 'Security Area', 
    'Public Area', 'Restricted Area'
  ];

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerminal.trim()) return;

    api.saveLocation({
      terminal: newTerminal.trim(),
      area: newArea.trim() || 'Area Operasional',
      zone: newZone,
      code: `KNO-LOC-${Date.now().toString().slice(-4)}`
    });

    setLocations(api.getLocations());
    setNewTerminal('');
    setNewArea('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <MapPin className="w-6 h-6 text-sky-600" />
          <h2 className="text-lg font-black text-slate-900">Hierarki Lokasi & Zona Bandara Kualanamu</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Struktur bertingkat: Airport → Terminal → Building → Floor → Area → Room → Equipment Location
        </p>
      </div>

      {/* Add Location Form */}
      <form onSubmit={handleAddLocation} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-3 text-xs items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block font-bold text-slate-700 mb-1">Terminal / Substation *</label>
          <input
            type="text"
            required
            value={newTerminal}
            onChange={e => setNewTerminal(e.target.value)}
            placeholder="e.g. Terminal Keberangkatan / Cargo Line 2"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
          />
        </div>

        <div className="flex-1 min-w-[180px]">
          <label className="block font-bold text-slate-700 mb-1">Area / Ruang Spesifik</label>
          <input
            type="text"
            value={newArea}
            onChange={e => setNewArea(e.target.value)}
            placeholder="e.g. Check-in Counter Island B"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
          />
        </div>

        <div className="w-44">
          <label className="block font-bold text-slate-700 mb-1">Zona Keamanan</label>
          <select
            value={newZone}
            onChange={e => setNewZone(e.target.value as ZoneType)}
            className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none bg-white font-semibold"
          >
            {zones.map(z => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="px-4 py-2 bg-sky-600 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm">
          <Plus className="w-4 h-4" /> Tambah Lokasi
        </button>
      </form>

      {/* Locations List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="p-3.5">Kode Lokasi</th>
                <th className="p-3.5">Terminal / Substation</th>
                <th className="p-3.5">Gedung & Lantai</th>
                <th className="p-3.5">Area & Ruangan</th>
                <th className="p-3.5">Equipment Specific</th>
                <th className="p-3.5">Zona Bandara</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {locations.map((loc) => (
                <tr key={loc.id} className="hover:bg-slate-50 transition">
                  <td className="p-3.5 font-mono font-bold text-sky-700">{loc.code}</td>
                  <td className="p-3.5 font-bold text-slate-900">{loc.terminal}</td>
                  <td className="p-3.5 text-slate-700">{loc.building || 'Main Building'} ({loc.floor || 'Level 1'})</td>
                  <td className="p-3.5 text-slate-700">{loc.area} - {loc.room || 'General Room'}</td>
                  <td className="p-3.5 text-slate-800 font-semibold">{loc.equipmentLocation || '-'}</td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-1 bg-sky-100 text-sky-900 border border-sky-300 text-[10px] font-extrabold rounded-md">
                      {loc.zone}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
