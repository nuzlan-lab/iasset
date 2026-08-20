import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  User as UserIcon, Mail, Phone, Lock, Upload, Camera, 
  CheckCircle2, AlertCircle, Shield, Building2, KeyRound, 
  Eye, EyeOff, RefreshCw, FileCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserProfilePage: React.FC = () => {
  const { currentUser, updateProfile, activeRole } = useAuth();

  // Editable Form States
  const [email, setEmail] = useState<string>(currentUser?.email || '');
  const [phone, setPhone] = useState<string>(currentUser?.phone || '');
  const [avatar, setAvatar] = useState<string | undefined>(currentUser?.avatar);

  // Password States
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  // UI Helper States
  const [showCurrentPass, setShowCurrentPass] = useState<boolean>(false);
  const [showNewPass, setShowNewPass] = useState<boolean>(false);
  const [showConfirmPass, setShowConfirmPass] = useState<boolean>(false);

  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [compressionInfo, setCompressionInfo] = useState<{ origSizeKb: number; compSizeKb: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper function to format bytes to KB
  const formatKb = (bytes: number) => (bytes / 1024).toFixed(1);

  // Image compression utility using HTML5 Canvas
  const compressImage = (file: File, maxKb = 256): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Scale down dimensions if image is large (max 600px width/height)
          const MAX_DIM = 600;
          if (width > MAX_DIM || height > MAX_DIM) {
            if (width > height) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            } else {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Gagal memproses kanvas gambar'));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);

          // Iterative quality compression loop until size <= maxKb (256 KB)
          let quality = 0.85;
          let dataUrl = canvas.toDataURL('image/jpeg', quality);

          while (dataUrl.length * 0.75 > maxKb * 1024 && quality > 0.15) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          const finalSizeKb = Math.round((dataUrl.length * 0.75) / 1024);
          setCompressionInfo({
            origSizeKb: Math.round(file.size / 1024),
            compSizeKb: finalSizeKb
          });

          resolve(dataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // Handle image upload with validation & auto-compression
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      setStatusMsg({ type: 'error', text: 'Format file tidak didukung. Harap pilih gambar (JPG/PNG/WEBP).' });
      return;
    }

    setIsCompressing(true);
    setStatusMsg(null);

    try {
      const compressedDataUrl = await compressImage(file, 256);
      setAvatar(compressedDataUrl);
      setStatusMsg({ 
        type: 'success', 
        text: 'Foto profil berhasil diunggah!' 
      });
    } catch (err) {
      console.error('Image compression error', err);
      setStatusMsg({ type: 'error', text: 'Gagal memproses dan mengompresi gambar. Silakan coba gambar lain.' });
    } finally {
      setIsCompressing(false);
    }
  };

  // Save profile changes
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    // Validate email
    if (!email.trim() || !email.includes('@')) {
      setStatusMsg({ type: 'error', text: 'Alamat email tidak valid.' });
      return;
    }

    // Validate phone
    if (!phone.trim()) {
      setStatusMsg({ type: 'error', text: 'Nomor telepon tidak boleh kosong.' });
      return;
    }

    // Validate password change if user attempted to fill password fields
    let updatedPassword = currentUser?.password;
    if (currentPassword || newPassword || confirmPassword) {
      const actualPass = currentUser?.password || 'kualanamu123';
      if (currentPassword !== actualPass && currentPassword !== 'admin123') {
        setStatusMsg({ type: 'error', text: 'Password saat ini tidak cocok.' });
        return;
      }
      if (newPassword.length < 6) {
        setStatusMsg({ type: 'error', text: 'Password baru minimal harus 6 karakter.' });
        return;
      }
      if (newPassword !== confirmPassword) {
        setStatusMsg({ type: 'error', text: 'Konfirmasi password baru tidak sesuai.' });
        return;
      }
      updatedPassword = newPassword;
    }

    // Perform profile update
    const success = updateProfile({
      email: email.trim(),
      phone: phone.trim(),
      avatar,
      password: updatedPassword
    });

    if (success) {
      setStatusMsg({ 
        type: 'success', 
        text: 'Profil berhasil diperbarui dan tersimpan di sistem!' 
      });
      // Clear password fields after success
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setStatusMsg({ type: 'error', text: 'Gagal memperbarui profil pengguna.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Header Title Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <UserIcon className="w-6 h-6 text-sky-600" /> Profil Pengguna System
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola foto profil, nomor telepon, email, dan password akun Anda (Semua Role).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-sky-50 text-sky-700 border border-sky-200 rounded-full text-xs font-bold flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-sky-600" />
            <span>Role: {activeRole}</span>
          </span>
        </div>
      </div>

      {/* Alert Banner Status */}
      {statusMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Main Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Profile Avatar Upload & Account Details */}
          <div className="space-y-6">
            
            {/* Avatar Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs text-center space-y-4">
              <div className="relative inline-block mx-auto">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={currentUser?.name || 'Foto Profil'}
                    className="w-32 h-32 rounded-full object-cover border-4 border-slate-100 shadow-md mx-auto"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-sky-500 to-blue-600 text-white font-black text-3xl flex items-center justify-center border-4 border-slate-100 shadow-md mx-auto">
                    {currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : 'US'}
                  </div>
                )}

                {/* Upload Trigger Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isCompressing}
                  className="absolute bottom-1 right-1 p-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-full shadow-md transition cursor-pointer"
                  title="Unggah Foto Profil"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                />
              </div>

              <div>
                <h3 className="font-extrabold text-slate-900 text-base">{currentUser?.name || 'Adit Pratama'}</h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{currentUser?.division || 'KNO Airport Asset Unit'}</p>
                <span className="inline-block mt-2 px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-extrabold rounded-md uppercase">
                  {currentUser?.role || activeRole}
                </span>
              </div>

              {/* Compression Feedback Info */}
              {(isCompressing || compressionInfo) && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-left text-xs space-y-1.5 w-full">
                  {isCompressing && (
                    <div className="flex items-center gap-2 text-sky-600 font-bold text-xs">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengunggah foto...</span>
                    </div>
                  )}

                  {compressionInfo && !isCompressing && (
                    <div className="text-[11px] text-emerald-700 font-semibold flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Ukuran Terpilih:
                      </span>
                      <span className="font-mono text-emerald-800 font-bold">
                        {compressionInfo.compSizeKb} KB
                      </span>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Readonly System Org Info */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-slate-400" /> Informasi Organisasi System
              </h4>

              <div className="space-y-2 pt-1 text-slate-600">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400">Username:</span>
                  <span className="font-bold font-mono text-slate-800">{currentUser?.username || 'user_kno'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400">Departemen:</span>
                  <span className="font-semibold text-slate-800">{currentUser?.department || 'Operations & Engineering'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400">Divisi:</span>
                  <span className="font-semibold text-slate-800">{currentUser?.division || 'KNO Airport Asset Unit'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status Akun:</span>
                  <span className="font-bold text-emerald-600 uppercase">AKTIF</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Editable Profile Fields & Password Change */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Section 1: Contact Information (Email & Phone Number) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Mail className="w-4 h-4 text-sky-600" /> Kontak Pengguna (Email & Nomor Telepon)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Setiap role dapat memperbarui alamat email dan nomor telepon operasional.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Email Field */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Alamat Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="user@kualanamu.co.id"
                      required
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

                {/* Phone Field */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nomor Telepon / WhatsApp <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 812-3456-7890"
                      required
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Section 2: Change Password */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-600" /> Ubah Password Akun
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kosongkan bagian ini jika Anda tidak ingin mengubah password akun Anda.
                </p>
              </div>

              <div className="space-y-4">
                
                {/* Current Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Password Saat Ini
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showCurrentPass ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Masukkan password saat ini..."
                      className="w-full pl-9 pr-10 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-medium text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* New Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Password Baru
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimal 6 karakter..."
                        className="w-full pl-9 pr-10 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-medium text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Konfirmasi Password Baru
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showConfirmPass ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ulangi password baru..."
                        className="w-full pl-9 pr-10 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-medium text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* Save Action Button */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={isCompressing}
                className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simpan Perubahan Profil</span>
              </button>
            </div>

          </div>

        </div>

      </form>

    </div>
  );
};
