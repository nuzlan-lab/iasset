import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Check, PenTool } from 'lucide-react';

interface SignatureProps {
  label: string;
  signatoryName: string;
  onSave: (signatureDataUrl: string) => void;
  existingSignature?: string;
}

export const DigitalSignature: React.FC<SignatureProps> = ({
  label,
  signatoryName,
  onSave,
  existingSignature
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(existingSignature || null);

  useEffect(() => {
    if (existingSignature) {
      setSignedUrl(existingSignature);
    }
  }, [existingSignature]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = '#0F172A'; // Dark Navy ink
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
    setSignedUrl(null);
  };

  const handleSaveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    const dataUrl = canvas.toDataURL('image/png');
    setSignedUrl(dataUrl);
    onSave(dataUrl);
  };

  return (
    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <PenTool className="w-4 h-4 text-sky-600" />
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">{label}</span>
        </div>
        <span className="text-xs font-medium text-slate-500">{signatoryName}</span>
      </div>

      {signedUrl ? (
        <div className="relative bg-white border border-emerald-200 rounded-lg p-3 text-center">
          <img src={signedUrl} alt="Digital Signature" className="mx-auto h-20 object-contain" />
          <p className="text-[10px] text-emerald-700 font-semibold mt-1 flex items-center justify-center gap-1">
            <Check className="w-3 h-3" /> Tanda Tangan Digital Terverifikasi ({signatoryName})
          </p>
          <button
            type="button"
            onClick={() => setSignedUrl(null)}
            className="mt-2 text-xs text-rose-600 hover:text-rose-800 underline font-medium"
          >
            Ulangi Tanda Tangan
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="border-2 border-dashed border-slate-300 rounded-lg bg-white overflow-hidden relative">
            <canvas
              ref={canvasRef}
              width={380}
              height={110}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full h-28 cursor-crosshair touch-none"
            />
            {!hasDrawn && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-400 text-xs italic">
                Goreskan tanda tangan Anda di sini
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={clearCanvas}
              className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition"
            >
              <Eraser className="w-3.5 h-3.5" /> Hapus
            </button>
            <button
              type="button"
              onClick={handleSaveSignature}
              disabled={!hasDrawn}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1 shadow-xs transition ${
                hasDrawn ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Check className="w-3.5 h-3.5" /> Simpan TTD
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
