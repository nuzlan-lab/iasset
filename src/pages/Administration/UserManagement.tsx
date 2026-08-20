import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Plus, Trash2, Shield, Eye, EyeOff, Lock, X, 
  CheckCircle2, Building2, KeyRound, Mail, Search, Sparkles, UserPlus 
} from 'lucide-react';
import { api } from '../../services/api';
import { User, UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';

export const UserManagement: React.FC = () => {
  const { activeRole } = useAuth();
  const [users, setUsers] = useState<User[]>(() => api.getUsers());
  const [departments, setDepartments] = useState<string[]>(() => api.getDepartments());
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'danger' } | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('MAINTENANCE / TEKNISI');
  const [dept, setDept] = useState('');
  const [customDept, setCustomDept] = useState('');
  const [isCreatingNewDept, setIsCreatingNewDept] = useState(false);
  const [phone, setPhone] = useState('');

  const triggerNotification = (message: string, type: 'success' | 'danger' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleOpenCreateModal = () => {
    const currentDepts = api.getDepartments();
    setDepartments(currentDepts);
    setName('');
    setUsername('');
    setEmail('');
    setPassword('kualanamu2026');
    setRole('MAINTENANCE / TEKNISI');
    setDept(currentDepts[0] || 'Technical & Engineering');
    setCustomDept('');
    setIsCreatingNewDept(false);
    setPhone('');
    setIsCreateModalOpen(true);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !email.trim() || !password.trim()) return;

    let finalDept = dept;
    if (isCreatingNewDept && customDept.trim()) {
      finalDept = customDept.trim();
      api.addDepartment(finalDept);
      setDepartments(api.getDepartments());
    }

    const savedUser = api.saveUser({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password: password.trim(),
      role,
      department: finalDept || 'Technical & Engineering',
      phone: phone.trim() || '+62 812-0000-1111',
      status: 'ACTIVE'
    });

    setUsers(api.getUsers());
    setIsCreateModalOpen(false);
    triggerNotification(`Petugas "${savedUser.name}" berhasil ditambahkan dengan role ${savedUser.role}.`);
  };

  const handleDeleteUser = () => {
    if (!userToDelete) return;

    const success = api.deleteUser(userToDelete.id);
    if (success) {
      setUsers(api.getUsers());
      triggerNotification(`Petugas "${userToDelete.name}" telah berhasil dihapus dari sistem.`, 'danger');
    }
    setUserToDelete(null);
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-4 rounded-2xl shadow-lg border flex items-center justify-between gap-3 text-xs font-extrabold text-white ${
              notification.type === 'danger' ? 'bg-rose-600 border-rose-500' : 'bg-emerald-600 border-emerald-500'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{notification.message}</span>
            </div>
            <button onClick={() => setNotification(null)} className="p-1 hover:bg-white/20 rounded">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-sky-50 border border-sky-100 text-sky-600 rounded-2xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Manajemen Petugas & Pengaturan Hak Akses (RBAC)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Kelola akun petugas operasional, teknisi, supervisor, serta password dan departemen kerja Bandara KNO.
              </p>
            </div>
          </div>
        </div>

        {activeRole === 'SUPER ADMIN' && (
          <button
            onClick={handleOpenCreateModal}
            className="w-full sm:w-auto px-5 py-3 bg-sky-600 hover:bg-sky-500 text-white text-xs font-black rounded-2xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Petugas Baru</span>
          </button>
        )}
      </div>

      {/* Filter and Table Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        
        {/* Table Search Header */}
        <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Cari nama, email, role, atau departemen..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
            />
          </div>
          <div className="text-[11px] font-bold text-slate-500">
            Total Petugas Terdaftar: <strong className="text-slate-900 font-black">{filteredUsers.length} Orang</strong>
          </div>
        </div>

        {/* User List Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-500 uppercase font-black tracking-wider text-[10px]">
                <th className="p-4">Nama Petugas</th>
                <th className="p-4">Email & Username</th>
                <th className="p-4">Role Operasional</th>
                <th className="p-4">Departemen Kerja</th>
                <th className="p-4 text-center">Status Account</th>
                {activeRole === 'SUPER ADMIN' && <th className="p-4 text-center">Aksi / Opsi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 font-bold">
                    Tidak ditemukan data petugas yang sesuai dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-sky-50/40 transition group">
                    <td className="p-4 font-bold text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-700 text-sky-400 flex items-center justify-center font-black text-xs shadow-xs uppercase">
                          {u.name.substring(0, 2)}
                        </div>
                        <div>
                          <p className="text-slate-900 font-black text-xs">{u.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{u.phone || '-'}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="font-mono font-extrabold text-sky-700 block">{u.username}</span>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-400" /> {u.email}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-slate-900 text-sky-400 font-mono text-[10px] font-extrabold rounded-lg border border-slate-800 tracking-wider inline-block">
                        {u.role}
                      </span>
                    </td>

                    <td className="p-4 text-slate-700 font-bold">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{u.department}</span>
                      </div>
                    </td>

                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-black text-[10px] rounded-lg border border-emerald-200">
                        ACTIVE
                      </span>
                    </td>

                    {activeRole === 'SUPER ADMIN' && (
                      <td className="p-4 text-center">
                        <button
                          type="button"
                          onClick={() => setUserToDelete(u)}
                          className="p-2 text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 hover:border-rose-600 rounded-xl transition shadow-2xs group-hover:shadow-xs cursor-pointer"
                          title="Hapus Petugas Ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Petugas Baru */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 my-8"
            >
              {/* Header */}
              <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm tracking-tight">Tambah User & Credential Petugas Baru</h3>
                    <p className="text-[11px] text-slate-300">Registrasi Staf & Pengaturan Akses Super Admin</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleCreateUser} className="p-6 space-y-4 text-xs">
                
                {/* Nama Lengkap */}
                <div>
                  <label className="block font-extrabold text-slate-800 mb-1">
                    Nama Lengkap Petugas *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Contoh: Ahmad Rizki, S.T."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold text-slate-900"
                  />
                </div>

                {/* Username & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-extrabold text-slate-800 mb-1">
                      Username Sistem *
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      placeholder="e.g. ahmadrizki"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono font-bold text-sky-800"
                    />
                  </div>

                  <div>
                    <label className="block font-extrabold text-slate-800 mb-1">
                      Email Petugas *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="ahmad@kualanamu.co.id"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold text-slate-900"
                    />
                  </div>
                </div>

                {/* Create Password Field */}
                <div>
                  <label className="block font-extrabold text-slate-800 mb-1 flex items-center justify-between">
                    <span>Create Password Petugas *</span>
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Akses Dibuat Oleh Super Admin
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Masukkan password akun petugas..."
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono font-bold text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Role Operasional Petugas */}
                <div>
                  <label className="block font-extrabold text-slate-800 mb-1">
                    Role Operasional Petugas *
                  </label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 text-sky-400 font-mono font-bold border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="SUPER ADMIN">SUPER ADMIN</option>
                    <option value="ASSET ADMIN">ASSET ADMIN</option>
                    <option value="OPERATION">OPERATION</option>
                    <option value="MAINTENANCE / TEKNISI">MAINTENANCE / TEKNISI</option>
                    <option value="QC / INSPECTOR">QC / INSPECTOR</option>
                    <option value="SUPERVISOR">SUPERVISOR</option>
                    <option value="MANAGEMENT">MANAGEMENT</option>
                  </select>
                </div>

                {/* Departemen Petugas & Create New Department Option */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-extrabold text-slate-800">
                      Departemen Kerja Petugas *
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCreatingNewDept(!isCreatingNewDept)}
                      className="text-[10px] font-black text-sky-600 hover:text-sky-700 underline"
                    >
                      {isCreatingNewDept ? 'Pilih Departemen Yang Ada' : '+ Buat Departemen Baru'}
                    </button>
                  </div>

                  {!isCreatingNewDept ? (
                    <select
                      value={dept}
                      onChange={e => {
                        if (e.target.value === '__NEW__') {
                          setIsCreatingNewDept(true);
                        } else {
                          setDept(e.target.value);
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold text-slate-800"
                    >
                      {departments.map((d, i) => (
                        <option key={i} value={d}>{d}</option>
                      ))}
                      <option value="__NEW__" className="font-extrabold text-sky-600">+ Buat Departemen Baru...</option>
                    </select>
                  ) : (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        required
                        value={customDept}
                        onChange={e => setCustomDept(e.target.value)}
                        placeholder="Ketik nama departemen baru (e.g. AVSEC Airport Security)..."
                        className="w-full px-3.5 py-2.5 bg-sky-50 border border-sky-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold text-slate-900"
                      />
                      <p className="text-[10px] text-sky-700 font-medium">
                        * Departemen baru akan otomatis disimpan ke daftar master sistem.
                      </p>
                    </div>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block font-extrabold text-slate-800 mb-1">
                    Nomor Telepon / Handphone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+62 812-3456-7890"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold text-slate-800"
                  />
                </div>

                {/* Form Buttons */}
                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-bold transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black shadow-md transition"
                  >
                    Simpan User Petugas
                  </button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {userToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 border border-rose-200 shadow-2xl text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-7 h-7" />
              </div>

              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Konfirmasi Hapus Petugas</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Apakah Anda yakin ingin menghapus petugas <strong className="text-slate-900 font-bold">{userToDelete.name}</strong> ({userToDelete.role}) dari sistem?
                </p>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-left text-xs space-y-1 font-mono">
                <p className="text-slate-600">Username: <strong className="text-slate-900">{userToDelete.username}</strong></p>
                <p className="text-slate-600">Email: <strong className="text-slate-900">{userToDelete.email}</strong></p>
                <p className="text-slate-600">Departemen: <strong className="text-slate-900">{userToDelete.department}</strong></p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserToDelete(null)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDeleteUser}
                  className="py-2.5 px-4 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-xl transition text-xs shadow-md"
                >
                  Ya, Hapus Petugas
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
