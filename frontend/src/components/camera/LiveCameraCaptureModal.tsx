/**
 * Avanza Visual Progress Tracking SaaS - Live Camera Capture Modal
 * STRICT REQUIREMENTS:
 * - Direct browser camera stream via getUserMedia.
 * - Mobile rear camera priority (facingMode: 'environment').
 * - NO gallery upload button, NO file picker.
 * - Live preview, framing guide, capture, retake, confirmation, and server submission.
 */

import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Camera,
  RotateCcw,
  Check,
  X,
  AlertCircle,
  FlipHorizontal,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../services/api';
import { Photo, Tracker } from '../../types';

interface LiveCameraCaptureModalProps {
  tracker: Tracker;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (savedPhoto: Photo & { formattedDate: string; dayNumber: number }) => void;
}

export const LiveCameraCaptureModal: React.FC<LiveCameraCaptureModalProps> = ({
  tracker,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [note, setNote] = useState<string>('');
  const [shutterFlash, setShutterFlash] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize Camera Stream
  const startCamera = async (mode: 'environment' | 'user') => {
    setIsInitializing(true);
    setCameraError(null);

    // Stop existing stream if running
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is not supported on this device/browser.');
      setIsInitializing(false);
      return;
    }

    try {
      // Constraints prioritizing mobile rear camera
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play().catch(() => {});
      }
      setIsInitializing(false);
    } catch (err: any) {
      console.error('Camera access error:', err);
      let errorMsg = 'Could not access camera. Please allow camera permissions in your browser.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = 'Camera permission denied. Proofly & Avanza require live camera access to document genuine visual proof.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = 'No camera found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMsg = 'Camera is currently in use by another application.';
      }
      setCameraError(errorMsg);
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    if (isOpen && !capturedImage) {
      startCamera(facingMode);
    }

    return () => {
      // Clean up camera stream on unmount
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isOpen, facingMode]);

  // Flip front/rear camera
  const handleToggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
  };

  // Capture frame from video to canvas
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    // Trigger visual shutter flash
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 150);

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror image if user/selfie camera is active for natural mirror feel
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedImage(dataUrl);

    // Stop stream while reviewing
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  // Retake photo: discard captured image and restart camera
  const handleRetake = () => {
    setCapturedImage(null);
    startCamera(facingMode);
  };

  // Submit captured photo to server
  const handleSave = async () => {
    if (!capturedImage) return;

    setIsSaving(true);
    try {
      const res = await api.captureLivePhoto(tracker._id, {
        imageBase64: capturedImage,
        note: note.trim(),
        metadata: {
          cameraFacing: facingMode,
        },
      });

      // Fire festive celebration confetti!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2547E8', '#C6F04A', '#5F31C4', '#FFFFFF'],
      });

      onSuccess(res.data);
      handleClose();
    } catch (err: any) {
      alert(err.message || 'Failed to save photograph.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCapturedImage(null);
    setNote('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4">
      <div className="relative w-full max-w-lg bg-[#16181D] border border-[#23262D] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#23262D] flex items-center justify-between bg-[#101114]">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: tracker.coverColor || '#2547E8' }}
            />
            <span className="font-heading font-semibold text-sm text-[#EEF0F2] truncate max-w-[200px] sm:max-w-xs">
              {tracker.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#C6F04A] bg-[#C6F04A]/10 px-2 py-0.5 rounded border border-[#C6F04A]/30">
              Live Proof Only
            </span>
            <button
              onClick={handleClose}
              className="p-1 text-[#55606D] hover:text-[#EEF0F2] rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewport Area */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[360px] sm:min-h-[420px] overflow-hidden">
          {/* Shutter flash overlay */}
          {shutterFlash && <div className="absolute inset-0 bg-white z-30 animate-fade-out" />}

          {/* Camera Error Screen */}
          {cameraError ? (
            <div className="p-6 text-center max-w-sm flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-3">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="font-heading font-bold text-base text-[#EEF0F2] mb-1">
                Camera Access Required
              </h3>
              <p className="text-xs text-[#8E99A8] mb-4 leading-relaxed">{cameraError}</p>
              <div className="text-[11px] text-[#55606D] bg-[#101114] p-3 rounded-lg border border-[#23262D] text-left mb-4 w-full">
                <p className="font-semibold text-[#EEF0F2] mb-1">Why live camera only?</p>
                <p>Avanza enforces genuine daily progress. File and gallery uploads are strictly disabled to maintain accountability.</p>
              </div>
              <button
                onClick={() => startCamera(facingMode)}
                className="bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : !capturedImage ? (
            /* Live Camera Stream */
            <div className="relative w-full h-full flex items-center justify-center">
              {isInitializing && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 text-white gap-2">
                  <div className="w-8 h-8 border-2 border-[#2547E8] border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-[#8E99A8]">Initializing camera stream...</span>
                </div>
              )}

              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover max-h-[460px] ${
                  facingMode === 'user' ? 'scale-x-[-1]' : ''
                }`}
              />

              {/* Progress Framing Guides (Grid & Crosshairs for consistent angle/pose) */}
              <div className="absolute inset-0 pointer-events-none border border-white/10 m-4 rounded-xl flex items-center justify-center">
                <div className="absolute inset-x-0 h-[1px] bg-white/10" />
                <div className="absolute inset-y-0 w-[1px] bg-white/10" />
                <div className="w-16 h-16 border border-white/20 rounded-full" />
                <div className="absolute bottom-2 left-2 text-[10px] text-white/50 font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#C6F04A]" />
                  <span>Avanza Certified Stream</span>
                </div>
              </div>

              {/* Flip Camera Button */}
              <button
                onClick={handleToggleFacingMode}
                className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-[#101114]/70 border border-white/20 text-white hover:bg-black transition-colors"
                title="Switch Camera (Front / Rear)"
              >
                <FlipHorizontal className="w-5 h-5" />
              </button>
            </div>
          ) : (
            /* Captured Photo Preview Screen */
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              <img
                src={capturedImage}
                alt="Captured Progress"
                className="w-full h-full object-contain max-h-[460px]"
              />

              {/* Tasteful Avanza Server Watermark Badge Preview */}
              <div className="absolute bottom-3 left-3 bg-[#101114]/85 border border-[#23262D] backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-left shadow-lg">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#EEF0F2]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6F04A]" />
                  <span>AVANZA PROOF</span>
                </div>
                <div className="text-[9px] font-mono text-[#8E99A8]">
                  Verified Server Timestamp on Save
                </div>
              </div>
            </div>
          )}

          {/* Hidden Canvas for frame snapshot */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Action Controls & Note Input */}
        <div className="p-4 bg-[#101114] border-t border-[#23262D] flex flex-col gap-3">
          {capturedImage ? (
            /* Confirmation controls */
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                  Personal Reflection / Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Day 12 - feeling energized, noticeable definition!"
                  maxLength={160}
                  className="w-full bg-[#16181D] border border-[#23262D] rounded-lg px-3 py-2 text-xs text-[#EEF0F2] placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRetake}
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#16181D] hover:bg-[#1D2027] border border-[#23262D] text-[#EEF0F2] py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-[#8E99A8]" />
                  <span>Retake Photo</span>
                </button>

                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white py-2.5 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-[#2547E8]/20 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-[#C6F04A]" />
                      <span>Confirm & Save Today's Proof</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Live Camera Shutter button */
            <div className="flex items-center justify-center py-2">
              <button
                onClick={handleCapture}
                disabled={isInitializing || !!cameraError}
                className="group relative w-16 h-16 rounded-full border-4 border-white/30 flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
              >
                <div className="w-12 h-12 rounded-full bg-white group-hover:bg-[#C6F04A] transition-colors shadow-lg" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
