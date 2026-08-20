import React, { useState, useEffect } from 'react';
import { RefreshCw, Server } from 'lucide-react';
import { getWIBTimeString } from '../../utils/dateUtils';

export type ConnectionQuality = 'good' | 'fair' | 'poor';

interface ConnectionState {
  quality: ConnectionQuality;
  latencyMs: number;
  label: string;
  serverNode: string;
  lastChecked: string;
}

export const Footer: React.FC = () => {
  const [connection, setConnection] = useState<ConnectionState>({
    quality: 'good',
    latencyMs: 24,
    label: 'Baik',
    serverNode: 'Cloud Run KNO (Asia-East1)',
    lastChecked: getWIBTimeString(true)
  });

  const [isTesting, setIsTesting] = useState(false);

  // Periodic health check simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setConnection(prev => {
        if (prev.quality === 'good') {
          return {
            ...prev,
            latencyMs: Math.floor(Math.random() * 20) + 15,
            lastChecked: getWIBTimeString(true)
          };
        } else if (prev.quality === 'fair') {
          return {
            ...prev,
            latencyMs: Math.floor(Math.random() * 100) + 180,
            lastChecked: getWIBTimeString(true)
          };
        } else {
          return {
            ...prev,
            latencyMs: 0,
            lastChecked: getWIBTimeString(true)
          };
        }
      });
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const handleTestPing = () => {
    setIsTesting(true);
    setTimeout(() => {
      setConnection(prev => ({
        ...prev,
        latencyMs: prev.quality === 'good' ? Math.floor(Math.random() * 15) + 18 : prev.quality === 'fair' ? 240 : 0,
        lastChecked: getWIBTimeString(true)
      }));
      setIsTesting(false);
    }, 500);
  };

  const setQualityMode = (q: ConnectionQuality) => {
    setConnection({
      quality: q,
      latencyMs: q === 'good' ? 24 : q === 'fair' ? 245 : 0,
      label: q === 'good' ? 'Baik' : q === 'fair' ? 'Kurang Baik' : 'Buruk',
      serverNode: 'Cloud Run KNO (Asia-East1)',
      lastChecked: getWIBTimeString(true)
    });
  };

  const getStatusDot = () => {
    switch (connection.quality) {
      case 'good':
        return (
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
        );
      case 'fair':
        return (
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
          </span>
        );
      case 'poor':
        return (
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
        );
    }
  };

  const getStatusTextClass = () => {
    switch (connection.quality) {
      case 'good':
        return 'text-emerald-700 font-bold';
      case 'fair':
        return 'text-amber-700 font-bold';
      case 'poor':
        return 'text-rose-700 font-bold';
    }
  };

  return (
    <footer className="bg-white/80 backdrop-blur-sm border-t border-slate-200/80 px-4 sm:px-6 py-2.5 text-xs text-slate-500 transition-all mt-auto shrink-0 w-full">
      <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
        
        {/* Left: System Identification */}
        <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
          <span className="font-bold text-slate-700">IASSET KNO</span>
          <span className="text-slate-300">•</span>
          <span className="hidden sm:inline text-slate-500">Bandara Internasional Kualanamu</span>
        </div>

        {/* Right: Ping Status Indicator & Refresh Icon */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-full">
            {getStatusDot()}
            <span className="font-mono text-[11px] font-bold text-slate-700">
              {connection.quality === 'poor' ? 'RTO' : `${connection.latencyMs} ms`}
            </span>
            <span className="text-[10px] text-slate-400 hidden sm:inline">({connection.label})</span>
          </div>

          <button
            onClick={handleTestPing}
            disabled={isTesting}
            className="p-1 text-slate-400 hover:text-sky-600 hover:bg-slate-100 rounded-md transition"
            title="Refresh Ping Server"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-sky-600' : ''}`} />
          </button>
        </div>

      </div>
    </footer>
  );
};

