import { Camera, Download, RotateCcw, Upload, X } from 'lucide-react';
import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { SantaWish } from '../data/wishMatcher';
import {
  drawSantaOverlay,
  PhotoboothFrameTheme,
} from '../utils/santaPhotoboothCanvas';
import { soundEngine } from '../utils/soundEngine';

interface PhotoboothModalProps {
  isOpen: boolean;
  wish: SantaWish | null;
  onClose: () => void;
}

const CANVAS_W = 1200;
const CANVAS_H = 900;

export function PhotoboothModal({
  isOpen,
  wish,
  onClose,
}: PhotoboothModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceMode, setSourceMode] = useState<'camera' | 'upload'>('camera');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [frameTheme, setFrameTheme] = useState<PhotoboothFrameTheme>('classic-sleigh');
  const [countdownNum, setCountdownNum] = useState<number | null>(null);
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    setSourceMode('camera');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraError('Live camera is unavailable in this browser. Upload a photo instead.');
      setSourceMode('upload');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch {
      setCameraError('Camera permission was declined or unavailable. You can upload a photo below.');
      setSourceMode('upload');
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setCapturedDataUrl(null);
      setCountdownNum(null);
      return;
    }

    if (!capturedDataUrl && sourceMode === 'camera') {
      void startCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, stopCamera, startCamera, capturedDataUrl, sourceMode]);

  // Render live composite preview onto canvas
  useEffect(() => {
    if (!isOpen || capturedDataUrl) return;
    let rafId = 0;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#0B1426';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          if (sourceMode === 'camera' && videoRef.current && cameraReady && videoRef.current.readyState >= 2) {
            const vid = videoRef.current;
            const vw = vid.videoWidth || CANVAS_W;
            const vh = vid.videoHeight || CANVAS_H;
            const scale = Math.max(CANVAS_W / vw, CANVAS_H / vh);
            const dw = vw * scale;
            const dh = vh * scale;
            const dx = (CANVAS_W - dw) / 2;
            const dy = (CANVAS_H - dh) / 2;

            // Mirror selfie feed horizontally
            ctx.save();
            ctx.translate(CANVAS_W, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(vid, dx, dy, dw, dh);
            ctx.restore();
          } else if (sourceMode === 'upload' && uploadedImgRef.current) {
            const img = uploadedImgRef.current;
            const iw = img.naturalWidth || CANVAS_W;
            const ih = img.naturalHeight || CANVAS_H;
            const scale = Math.max(CANVAS_W / iw, CANVAS_H / ih);
            const dw = iw * scale;
            const dh = ih * scale;
            const dx = (CANVAS_W - dw) / 2;
            const dy = (CANVAS_H - dh) / 2;
            ctx.drawImage(img, dx, dy, dw, dh);
          } else {
            // Clean twilight studio backdrop before camera/photo loads
            const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
            grad.addColorStop(0, '#0C172E');
            grad.addColorStop(1, '#16284C');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

            ctx.fillStyle = '#94A3B8';
            ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(
              sourceMode === 'camera'
                ? 'Starting live camera preview...'
                : 'Upload a photo to pose beside Santa Claus',
              CANVAS_W * 0.36,
              CANVAS_H * 0.48
            );
            ctx.textAlign = 'left';
          }

          drawSantaOverlay(ctx, CANVAS_W, CANVAS_H, frameTheme, wish);
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, capturedDataUrl, sourceMode, cameraReady, frameTheme, wish]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        uploadedImgRef.current = img;
        setSourceMode('upload');
        setCapturedDataUrl(null);
        stopCamera();
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCapture = () => {
    if (countdownNum !== null) return;
    setCountdownNum(3);

    const step = (val: number) => {
      if (val > 1) {
        window.setTimeout(() => {
          setCountdownNum(val - 1);
          step(val - 1);
        }, 750);
      } else {
        window.setTimeout(() => {
          setCountdownNum(null);
          const canvas = canvasRef.current;
          if (canvas) {
            soundEngine.playDoorUnlockChime();
            setCapturedDataUrl(canvas.toDataURL('image/png'));
          }
        }, 750);
      }
    };
    step(3);
  };

  const handleDownload = () => {
    if (!capturedDataUrl) return;
    const link = document.createElement('a');
    link.href = capturedDataUrl;
    const safeName = (wish?.name || 'santa-keepsake')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.download = `santa-photobooth-${safeName}.png`;
    link.click();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Santa Claus Photobooth"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-sky-300/22 bg-[#080E1C] p-5 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-sky-200/12 pb-3.5">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-100 sm:text-2xl">
              Santa Claus Photobooth
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {wish
                ? `Gift delivered for ${wish.name} in ${wish.destination} · Pose beside Santa Claus`
                : 'Pose beside Santa Claus and save your festive keepsake portrait'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photobooth"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Hidden video & file input */}
        <video ref={videoRef} playsInline muted className="hidden" />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Preview Stage */}
        <div className="relative mt-4 overflow-hidden rounded-xl border border-sky-200/14 bg-[#0B1426]">
          {capturedDataUrl ? (
            <img
              src={capturedDataUrl}
              alt="Captured portrait with Santa Claus"
              className="aspect-[4/3] w-full object-contain"
            />
          ) : (
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="aspect-[4/3] w-full block"
            />
          )}

          {countdownNum !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35">
              <span className="font-display text-7xl font-bold text-amber-300">
                {countdownNum}
              </span>
            </div>
          )}
        </div>

        {cameraError && (
          <p className="mt-2.5 text-xs text-amber-200/90">{cameraError}</p>
        )}

        {/* Controls Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {/* Frame Theme Selector */}
          <div className="flex items-center gap-1 rounded-lg bg-white/5 p-1">
            {(
              [
                { id: 'classic-sleigh', label: 'Crimson Frame' },
                { id: 'north-pole-stamp', label: 'Polar Blue' },
                { id: 'starlight-gold', label: 'Golden Border' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                disabled={Boolean(capturedDataUrl)}
                onClick={() => setFrameTheme(t.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                  frameTheme === t.id
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {!capturedDataUrl ? (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 rounded-lg border border-sky-200/18 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/6 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  <span>Upload Photo</span>
                </button>

                {sourceMode === 'upload' && (
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="flex items-center gap-1.5 rounded-lg border border-sky-200/18 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/6 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>Use Camera</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCapture}
                  disabled={countdownNum !== null}
                  className="flex items-center gap-1.5 rounded-lg bg-[#F5B942] px-4 py-2 text-xs font-semibold text-[#080E1C] transition-colors hover:bg-[#f7c660] cursor-pointer disabled:opacity-60"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{countdownNum !== null ? 'Smile...' : 'Take Picture'}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setCapturedDataUrl(null);
                    if (sourceMode === 'camera') void startCamera();
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-sky-200/18 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/6 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retake</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 rounded-lg bg-[#F5B942] px-4 py-2 text-xs font-semibold text-[#080E1C] transition-colors hover:bg-[#f7c660] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Keepsake PNG</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
