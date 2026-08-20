import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Plane, Lock, User as UserIcon, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const { login, settings } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Smooth Canvas Animated Background (Airport Radar & Runway Pulse)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let angle = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.fillStyle = '#050B14'; // Ultra dark aviation navy
      ctx.fillRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.max(width, height) * 0.6;

      // Draw Radar Circles
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.15)'; // Airport Blue
      ctx.lineWidth = 1;
      for (let r = 100; r < maxRadius; r += 120) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw Grid Lines
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.moveTo(centerX, 0);
      ctx.lineTo(centerX, height);
      ctx.stroke();

      // Radar Rotating Sweep
      angle += 0.008;
      const sweepGradient = ctx.createConicGradient(angle, centerX, centerY);
      sweepGradient.addColorStop(0, 'rgba(2, 132, 199, 0.35)');
      sweepGradient.addColorStop(0.1, 'rgba(2, 132, 199, 0.05)');
      sweepGradient.addColorStop(1, 'transparent');

      ctx.fillStyle = sweepGradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, maxRadius, 0, Math.PI * 2);
      ctx.fill();

      // Animated Glowing Runway Light Dots
      const time = Date.now() * 0.002;
      ctx.fillStyle = '#F97316'; // Aviation Orange Accent
      for (let i = -10; i <= 10; i++) {
        const x = centerX + i * 80;
        const y = centerY + Math.sin(time + i) * 15 + i * 20;
        ctx.beginPath();
        ctx.arc(x, y, (Math.sin(time + i) + 1.5) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Masukkan username/email dan password.');
      return;
    }
    const success = login(username.trim(), password.trim());
    if (!success) {
      setErrorMsg('Login gagal. Username atau password tidak sesuai.');
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden font-sans">
      {/* Background Animated Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent pointer-events-none" />

      {/* Main Login Container */}
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-slate-900/90 border border-slate-800 backdrop-blur-xl rounded-3xl shadow-2xl p-8 space-y-6">
          
          {/* Logo & Header */}
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-3">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt="App Logo" className="h-20 max-w-[240px] object-contain drop-shadow-lg" />
              ) : (
                <Plane className="w-16 h-16 rotate-45 transform text-sky-400 drop-shadow-md" />
              )}
            </div>
            <h1 className="font-extrabold text-xl text-white tracking-wide uppercase">
              {settings.appName || 'IASS KUALANAMU ASSET MANAGEMENT SYSTEM'}
            </h1>
            <p className="text-xs text-sky-400 font-semibold tracking-wider uppercase">
              BANDARA INTERNASIONAL KUALANAMU (KNO)
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Username / Email Petugas
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username atau email"
                  className="w-full bg-slate-950/80 border border-slate-700 text-white placeholder-slate-500 pl-10 pr-4 py-3 text-xs rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full bg-slate-950/80 border border-slate-700 text-white placeholder-slate-500 pl-10 pr-4 py-3 text-xs rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition font-medium"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-rose-400 bg-rose-950/50 border border-rose-800/80 p-2.5 rounded-xl text-center">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-sky-600/30 tracking-wider uppercase flex items-center justify-center gap-2 transition cursor-pointer"
            >
              MASUK KE SISTEM <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-[10px] text-slate-500 font-medium">
            © 2026 PT IASS Indonesia - Cabang Bandara Kualanamu
          </div>

        </div>
      </motion.div>
    </div>
  );
};
