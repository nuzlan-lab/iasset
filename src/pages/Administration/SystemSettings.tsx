import React, { useState, useRef } from 'react';
import { 
  Settings, Image, Save, CheckCircle2, Upload, Trash2, 
  RotateCcw, Sparkles, Building2, Eye, ShieldCheck, FileImage,
  Clock, Globe, Megaphone, Bell
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getWIBTimestamp, getWIBTimeString } from '../../utils/dateUtils';
import { DashboardAnnouncementModal } from '../../components/common/DashboardAnnouncementModal';

export const SystemSettings: React.FC = () => {
  const { settings, updateSettings } = useAuth();
  
  const [appName, setAppName] = useState(settings.appName || 'IASSET KUALANAMU');
  const [appCode, setAppCode] = useState(settings.appCode || 'IASSET');
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  const [loginBackgroundType, setLoginBackgroundType] = useState(settings.loginBackgroundType || 'ANIMATED_RADAR');
  const [loginCustomBgUrl, setLoginCustomBgUrl] = useState(settings.loginCustomBgUrl || '');

  // Announcement Popup States
  const [popupEnabled, setPopupEnabled] = useState<boolean>(settings.popupEnabled ?? true);
  const [popupTitle, setPopupTitle] = useState<string>(settings.popupTitle || 'Pengumuman Operasional Bandara');
  const [popupMessage, setPopupMessage] = useState<string>(
    settings.popupMessage || 'Selamat datang di Sistem Manajemen Aset Kualanamu (IASSET KNO). Seluruh personil diimbau untuk selalu memeriksa jadwal pemeliharaan berkala dan mematuhi standar keselamatan kerja penerbangan.'
  );
  const [popupImageUrl, setPopupImageUrl] = useState<string>(settings.popupImageUrl || '');
  const [popupDisplayDelaySec, setPopupDisplayDelaySec] = useState<number>(settings.popupDisplayDelaySec || 3);
  const [showPopupPreview, setShowPopupPreview] = useState<boolean>(false);
  
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const popupImgInputRef = useRef<HTMLInputElement>(null);

  // File Upload Handler for Popup Image
  const handlePopupImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar (PNG, JPG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      if (evt.target?.result) {
        setPopupImageUrl(evt.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // File Upload Handler (Converts image file to Base64 Data URL)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const processImageFile = (file: File) => {
    setUploadError(null);
    
    // Check file type
    if (!file.type.startsWith('image/')) {
      setUploadError('File harus berupa gambar (PNG, JPG, WEBP, atau SVG).');
      return;
    }

    // Check size limit (max 3MB)
    if (file.size > 3 * 1024 * 1024) {
      setUploadError('Ukuran file maksimal 3MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setLogoUrl(event.target.result as string);
      }
    };
    reader.onerror = () => {
      setUploadError('Gagal membaca file gambar.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleResetLogo = () => {
    setLogoUrl('');
    setUploadError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      appName,
      appCode,
      logoUrl,
      loginBackgroundType,
      loginCustomBgUrl,
      popupEnabled,
      popupTitle,
      popupMessage,
      popupImageUrl,
      popupDisplayDelaySec
    });
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shadow-xs">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Pengaturan Logo & Branding Sistem</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Super Admin Control Panel — Upload logo baru, ubah identitas aplikasi, dan kustomisasi background login.
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-amber-600" /> Super Admin Access
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* SECTION 1: LOGO UPLOAD & BRANDING */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Image className="w-5 h-5 text-blue-600" />
              <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">
                1. Upload & Pengaturan Logo Aplikasi
              </h3>
            </div>
            {logoUrl && (
              <button
                type="button"
                onClick={handleResetLogo}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 hover:bg-rose-50 px-2.5 py-1 rounded-lg transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset ke Default
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Drag & Drop Upload Zone */}
            <div className="lg:col-span-7 space-y-4">
              <label className="block text-xs font-bold text-slate-700">
                Upload File Logo Resmi (PNG / JPG / WEBP / SVG)
              </label>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[200px] ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50/70 scale-[1.01]' 
                    : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50/60 bg-slate-50/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/webp, image/svg+xml"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {logoUrl ? (
                  <div className="space-y-3 flex flex-col items-center">
                    <div className="w-20 h-20 p-2 bg-white rounded-2xl border border-slate-200 shadow-md flex items-center justify-center overflow-hidden relative group">
                      <img src={logoUrl} alt="Uploaded Logo Preview" className="max-w-full max-h-full object-contain" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-emerald-600 flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Logo Aktif Dipasang
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Klik area ini atau tarik file baru untuk mengganti logo.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 flex flex-col items-center">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shadow-xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">
                      Tarik & Drop file logo di sini, atau <span className="text-blue-600 underline">Pilih File</span>
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Format disarankan: PNG Transparan atau SVG (Maks. 3MB)
                    </p>
                  </div>
                )}
              </div>

              {uploadError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
                  {uploadError}
                </div>
              )}

              {/* Direct Image URL input option */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Atau Masukkan URL Gambar Logo Direct
                </label>
                <div className="relative">
                  <FileImage className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="url"
                    value={logoUrl}
                    onChange={(e) => {
                      setLogoUrl(e.target.value);
                      setUploadError(null);
                    }}
                    placeholder="https://domain.com/assets/logo.png"
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-xs outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                  />
                </div>
              </div>

            </div>

            {/* Right Column: Live Mockup Preview */}
            <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
                <Eye className="w-4 h-4 text-blue-600" /> Preview Tampilan Logo
              </div>

              {/* Mockup 1: Dark Sidebar Header */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  1. Tampilan Sidebar Navigation (Dark Mode)
                </p>
                <div className="bg-[#0F172A] p-4 rounded-xl border border-slate-800 text-white flex items-center gap-3.5">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Sidebar Logo Preview" className="h-14 max-w-[64px] object-contain shrink-0 drop-shadow-md" />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-tr from-sky-500 via-blue-600 to-amber-500 rounded-xl flex items-center justify-center font-black text-white text-xl shrink-0 shadow-md">
                      IA
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs text-white leading-snug break-words">{appName || 'IASSET BANDARA KUALANAMU'}</h4>
                    <p className="text-[9px] text-sky-400 uppercase tracking-wider font-bold mt-0.5">{appCode ? `${appCode} SYSTEM` : 'KUALANAMU SYSTEM'}</p>
                  </div>
                </div>
              </div>

              {/* Mockup 2: Light Login Screen Badge */}
              <div className="space-y-1 pt-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  2. Tampilan Header Login Card
                </p>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center space-y-2">
                  <div className="flex justify-center my-1">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Login Logo Preview" className="h-12 max-w-full object-contain" />
                    ) : (
                      <Building2 className="w-10 h-10 text-sky-400" />
                    )}
                  </div>
                  <h4 className="font-extrabold text-xs text-white uppercase tracking-wider">{appName || 'IASSET SYSTEM'}</h4>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* SECTION 2: SYSTEM IDENTITY TEXT */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">
              2. Identitas Teks Sistem Enterprise
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Utama Aplikasi *</label>
              <input
                type="text"
                required
                value={appName}
                onChange={e => setAppName(e.target.value)}
                placeholder="Contoh: IASSET Bandara Kualanamu"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-bold text-slate-900 focus:ring-1 focus:ring-blue-500 bg-white"
              />
              <p className="text-[10px] text-slate-400 mt-1">Ditampilkan pada judul header dan menu utama.</p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Singkatan / Kode Sistem</label>
              <input
                type="text"
                value={appCode}
                onChange={e => setAppCode(e.target.value)}
                placeholder="Contoh: IASSET-KNO"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-mono font-bold focus:ring-1 focus:ring-blue-500 bg-white"
              />
              <p className="text-[10px] text-slate-400 mt-1">Digunakan pada cetak laporan dan QR tag asset.</p>
            </div>
          </div>
        </div>

        {/* SECTION 3: LOGIN BACKGROUND SETTINGS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">
              3. Gaya Visual Background Halaman Login
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
              loginBackgroundType === 'ANIMATED_RADAR' 
                ? 'border-blue-500 bg-blue-50/60 ring-1 ring-blue-500' 
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
            }`}>
              <input
                type="radio"
                name="bgType"
                value="ANIMATED_RADAR"
                checked={loginBackgroundType === 'ANIMATED_RADAR'}
                onChange={() => setLoginBackgroundType('ANIMATED_RADAR')}
                className="mt-0.5 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="font-bold text-slate-900 block text-xs">Radar & Runway Sweep (Default)</span>
                <span className="text-[11px] text-slate-500 mt-0.5 block leading-relaxed">
                  Canvas animasi garis radar penerbangan dan titik lampu runway interaktif.
                </span>
              </div>
            </label>

            <label className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
              loginBackgroundType === 'CUSTOM_IMAGE' 
                ? 'border-blue-500 bg-blue-50/60 ring-1 ring-blue-500' 
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
            }`}>
              <input
                type="radio"
                name="bgType"
                value="CUSTOM_IMAGE"
                checked={loginBackgroundType === 'CUSTOM_IMAGE'}
                onChange={() => setLoginBackgroundType('CUSTOM_IMAGE')}
                className="mt-0.5 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="font-bold text-slate-900 block text-xs">Custom Background Wallpaper</span>
                <span className="text-[11px] text-slate-500 mt-0.5 block leading-relaxed">
                  Menggunakan foto latar belakang kustom resolusi tinggi.
                </span>
              </div>
            </label>
          </div>

          {loginBackgroundType === 'CUSTOM_IMAGE' && (
            <div className="pt-2">
              <label className="block font-bold text-slate-700 mb-1">URL Foto Custom Background</label>
              <input
                type="url"
                value={loginCustomBgUrl}
                onChange={e => setLoginCustomBgUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none text-xs bg-white"
              />
            </div>
          )}
        </div>

        {/* SECTION 3: TIMEZONE CONFIGURATION & SYNCHRONIZATION */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">
                3. Pengaturan Zona Waktu Sistem & Sinkronisasi Log (WIB)
              </h3>
            </div>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-black flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> AKTIF & TERKUNCI
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Globe className="w-4 h-4 text-blue-600" /> Standar Zona Waktu Aplikasi
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Seluruh transaksi data, pembuatan Work Order, catatan Audit Trail, dan log inspeksi terikat pada standar resmi:
              </p>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200 font-mono text-slate-800 font-bold text-xs space-y-1">
                <div>Standard: <span className="text-emerald-700">WIB (Waktu Indonesia Barat)</span></div>
                <div>IANA Identifier: <span className="text-slate-600">Asia/Jakarta</span></div>
                <div>UTC Offset: <span className="text-slate-600">UTC+07:00</span></div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Clock className="w-4 h-4 text-emerald-600" /> Status Jam Server Real-time (WIB)
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Waktu server aktif saat ini secara otomatis digunakan untuk mencatat seluruh log sistem:
              </p>
              <div className="p-2.5 bg-emerald-50 text-emerald-900 rounded-lg border border-emerald-200 font-mono font-extrabold text-xs">
                Waktu Aktif: {getWIBTimestamp(true, true)}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: POPUP PENGUMUMAN DASHBOARD (SEMUA ROLE) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-sky-600" />
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm tracking-wide">
                  4. Pengaturan Popup Pengumuman Dashboard (Semua Role)
                </h3>
                <p className="text-[11px] text-slate-500 font-normal">
                  Popup otomatis muncul setelah beberapa detik saat user login dan mengakses dashboard.
                </p>
              </div>
            </div>

            {/* Enable/Disable Toggle */}
            <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200">
              <span className="text-xs font-bold text-slate-700">Status Popup:</span>
              <button
                type="button"
                onClick={() => setPopupEnabled(!popupEnabled)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  popupEnabled ? 'bg-sky-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    popupEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className={`text-xs font-black uppercase ${popupEnabled ? 'text-sky-700' : 'text-slate-400'}`}>
                {popupEnabled ? 'AKTIF' : 'NONAKTIF'}
              </span>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Delay Timer */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Waktu Tunda Muncul (Detik) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={popupDisplayDelaySec}
                  onChange={(e) => setPopupDisplayDelaySec(parseInt(e.target.value) || 3)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-bold font-mono focus:border-sky-500 focus:ring-1 focus:ring-sky-500 bg-white"
                />
                <p className="text-[10px] text-slate-400 mt-1">Default 3 detik setelah dashboard dibuka.</p>
              </div>

              {/* Popup Title */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  Judul Pengumuman Popup <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={popupTitle}
                  onChange={(e) => setPopupTitle(e.target.value)}
                  placeholder="Misal: Pengumuman Pemeliharaan Runway 05/23"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none font-bold focus:border-sky-500 focus:ring-1 focus:ring-sky-500 bg-white"
                />
              </div>

            </div>

            {/* Popup Message */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Isi Teks / Pesan Pengumuman <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={popupMessage}
                onChange={(e) => setPopupMessage(e.target.value)}
                placeholder="Tuliskan pengumuman resmi atau informasi operasional bandara..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 text-xs font-medium text-slate-800 bg-white leading-relaxed"
              />
            </div>

            {/* Popup Image Upload or URL */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Foto / Banner Gambar Pengumuman (Opsional)
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <input
                  type="url"
                  value={popupImageUrl}
                  onChange={(e) => setPopupImageUrl(e.target.value)}
                  placeholder="Atau tempel URL gambar: https://..."
                  className="flex-1 w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-xs font-medium bg-white"
                />
                <button
                  type="button"
                  onClick={() => popupImgInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-600" /> Upload Banner
                </button>
                <input
                  type="file"
                  ref={popupImgInputRef}
                  onChange={handlePopupImageFileChange}
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                />
                {popupImageUrl && (
                  <button
                    type="button"
                    onClick={() => setPopupImageUrl('')}
                    className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold transition shrink-0"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>

              {popupImageUrl && (
                <div className="mt-3 relative w-full h-32 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                  <img
                    src={popupImageUrl}
                    alt="Preview Banner Popup"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Preview Button */}
            <div className="pt-2 flex justify-start">
              <button
                type="button"
                onClick={() => setShowPopupPreview(true)}
                className="px-4 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 font-bold rounded-xl text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <Eye className="w-4 h-4 text-sky-600" /> Uji Coba Tampilan Popup (Preview Modal)
              </button>
            </div>

          </div>
        </div>

        {/* Modal Live Preview Trigger for Super Admin */}
        {showPopupPreview && (
          <DashboardAnnouncementModal
            currentPath="/dashboard/executive"
            forceShow={true}
            onCloseForce={() => setShowPopupPreview(false)}
          />
        )}

        {/* SUCCESS NOTIFICATION */}
        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-1 shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-extrabold text-slate-900">Pengaturan Logo & Branding Berhasil Disimpan!</p>
              <p className="text-[11px] text-emerald-700 font-normal mt-0.5">Logo baru telah diterapkan secara langsung di seluruh menu sidebar, header, dan halaman login.</p>
            </div>
          </div>
        )}

        {/* SAVE BUTTON BAR */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl flex items-center gap-2 shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <Save className="w-4 h-4" /> Simpan Perubahan Branding
          </button>
        </div>

      </form>
    </div>
  );
};

