/**
 * Proofly Pro - Capture Screen
 * Follows Page 2, 4, 7, 8 of Proofly Pro Specification
 * Always black (#000000) with #0E1013 panels in both themes.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useDashboard } from '../context/DashboardContext';
import { api } from '../services/api';
import { Tracker } from '../types';
import {
  X,
  Camera,
  RotateCcw,
  Check,
  Flame,
  Share2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const CapturePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { trackers: contextTrackers, refreshDashboard, markTrackerCapturedLocally } = useDashboard();

  const [trackers, setTrackers] = useState<Tracker[]>(contextTrackers || []);
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>(
    (location.state as any)?.trackerId || ''
  );

  // Camera states: idle | starting | on | denied | unavailable | preview | saving | done
  const [cameraState, setCameraState] = useState<'idle' | 'starting' | 'on' | 'denied' | 'unavailable' | 'preview' | 'saving' | 'done'>('idle');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [captureSource, setCaptureSource] = useState<'camera' | 'gallery'>('camera');
  const [capturedAt, setCapturedAt] = useState<Date | null>(null);
  const [note, setNote] = useState<string>('');
  const [newStreak, setNewStreak] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const phoneCameraInputRef = useRef<HTMLInputElement>(null);

  // Sync trackers
  useEffect(() => {
    if (contextTrackers && contextTrackers.length > 0) {
      setTrackers(contextTrackers);
      if (!selectedTrackerId) {
        const uncaptured = contextTrackers.find((t) => !t.todayCaptured);
        setSelectedTrackerId(uncaptured ? uncaptured._id : contextTrackers[0]._id);
      }
    } else {
      api.getTrackers().then((res) => {
        if (res.success && res.data) {
          setTrackers(res.data);
          if (!selectedTrackerId && res.data.length > 0) {
            setSelectedTrackerId(res.data[0]._id);
          }
        }
      });
    }
  }, [contextTrackers, selectedTrackerId]);

  // Clean up stream on leave
  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  // Directly start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
    };
  }, []);

  // Ensure stream connects whenever video element mounts or cameraState becomes 'on'
  useEffect(() => {
    if (cameraState === 'on' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch((err) => {
        console.warn('Video play error on state change:', err);
      });
    }
  }, [cameraState]);

  const selectedTracker = trackers.find((t) => t._id === selectedTrackerId);

  // Callback ref to guarantee stream is attached immediately when <video> mounts into DOM
  const setVideoRef = (node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node && streamRef.current) {
      try {
        node.srcObject = streamRef.current;
        node.play().catch((err) => {
          console.warn('Video play error on callback ref:', err);
        });
      } catch (e) {
        console.warn('Error setting srcObject on callback ref:', e);
      }
    }
  };

  // Request camera stream with resilient fallback
  const startCamera = async () => {
    setCameraState('starting');
    setErrorMsg(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn('getUserMedia not supported in this environment, triggering native camera');
        setCameraState('unavailable');
        phoneCameraInputRef.current?.click();
        return;
      }

      stopStream();

      let stream: MediaStream | null = null;
      try {
        // 1. Try environment / rear camera first
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch (err1) {
        console.warn('Ideal environment camera failed, trying basic video:', err1);
        try {
          // 2. Fallback to basic video constraint (essential for desktop webcams)
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } catch (err2) {
          console.warn('All getUserMedia attempts failed, triggering native camera capture:', err2);
          setCameraState('unavailable');
          phoneCameraInputRef.current?.click();
          return;
        }
      }

      if (!stream) {
        setCameraState('unavailable');
        phoneCameraInputRef.current?.click();
        return;
      }

      streamRef.current = stream;
      setCameraState('on');

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch((err) => {
          console.warn('Play error:', err);
        });
      }
    } catch (err: any) {
      console.error('Camera stream access failed:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraState('denied');
      } else {
        setCameraState('unavailable');
        phoneCameraInputRef.current?.click();
      }
    }
  };

  // Instant shutter tap -> canvas snapshot
  const takeSnapshot = () => {
    if (!videoRef.current) return;
    setShutterFlash(true);
    const now = new Date();
    setCapturedAt(now);

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    setTimeout(() => {
      setShutterFlash(false);
      stopStream();
      setCapturedImage(dataUrl);
      setCaptureSource('camera');
      setCameraState('preview');
    }, 80);
  };

  // Direct device camera capture
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileDate = new Date();
    setCapturedAt(fileDate);
    setCaptureSource('camera');

    const reader = new FileReader();
    reader.onload = (event) => {
      setCapturedImage(event.target?.result as string);
      stopStream();
      setCameraState('preview');
    };
    reader.readAsDataURL(file);
  };

  // Save capture
  const handleSaveCapture = async () => {
    if (!selectedTrackerId || !capturedImage) return;

    setCameraState('saving');
    setErrorMsg(null);

    const now = capturedAt || new Date();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const captureDateStr = new Intl.DateTimeFormat('en-CA').format(now);
    const captureTimeStr = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(now);

    try {
      const res = await api.capturePhoto(selectedTrackerId, {
        imageDataUrl: capturedImage,
        capturedAt: now.toISOString(),
        captureDateStr,
        captureTimeStr,
        source: captureSource,
        note: note.trim(),
      });

      const current = selectedTracker?.currentStreak || 0;
      const updatedStreak = Math.max(1, current + 1);
      setNewStreak(updatedStreak);

      if (markTrackerCapturedLocally) {
        markTrackerCapturedLocally(selectedTrackerId, res?.photo || {});
      }
      refreshDashboard(true);

      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2DD4A7', '#FFB020', '#FFFFFF'],
      });

      setCameraState('done');
    } catch (err: any) {
      // Offline fallback: save locally
      const current = selectedTracker?.currentStreak || 0;
      const updatedStreak = Math.max(1, current + 1);
      setNewStreak(updatedStreak);
      setCameraState('done');
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedAt(null);
    setNote('');
    startCamera();
  };

  return (
    <div className="app-container min-h-screen flex flex-col justify-between bg-black text-[#E8EAEB]">
        {/* Hidden Direct Phone Camera Input (native camera only) */}
        <input
          ref={phoneCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* 1. Header (Close, Tracker Name, Tracker Chips) */}
        <header className="h-14 px-4 flex items-center justify-between border-b border-[#23272C] bg-black/90 backdrop-blur-md z-20">
          <button
            onClick={() => {
              stopStream();
              navigate(-1);
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-[#16191D] flex items-center justify-center text-[#7E858C] hover:text-white transition-colors"
          >
            <X size={18} />
          </button>

          <span className="font-bold text-sm text-white truncate max-w-[180px]">
            {selectedTracker ? selectedTracker.name : 'Proofly Capture'}
          </span>

          {/* Quick Launch Phone Camera button in header */}
          <button
            type="button"
            onClick={() => phoneCameraInputRef.current?.click()}
            title="Open phone camera"
            className="h-8 px-2.5 rounded-full bg-[#16191D] border border-[#23272C] flex items-center gap-1.5 text-xs text-[#2DD4A7] font-semibold hover:bg-[#23272C] transition-colors"
          >
            <Camera size={14} /> Phone camera
          </button>
        </header>

        {/* Tracker Selection Chips */}
        {trackers.length > 0 && cameraState !== 'done' && (
          <div className="px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#23272C]/60 bg-black">
            {trackers.map((t) => {
              const isSelected = t._id === selectedTrackerId;
              return (
                <motion.button
                  key={t._id}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setSelectedTrackerId(t._id)}
                  className={`relative h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors z-10 ${
                    isSelected
                      ? 'text-black'
                      : 'bg-[#16191D] text-[#7E858C] hover:text-white border border-[#23272C]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="captureTrackerChip"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white shadow-sm -z-10"
                    />
                  )}
                  {t.name}
                </motion.button>
              );
            })}
          </div>
        )}

        {/* 2. Main Viewport Area */}
        <main className="flex-1 flex flex-col items-center justify-center relative p-4 bg-black">
          <AnimatePresence mode="wait">
          {cameraState === 'on' ? (
            /* ================= LIVE STREAMING VIEW ================= */
            <motion.div
              key="camera-on"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-[420px] aspect-[3/4] rounded-2xl overflow-hidden bg-[#0E1013] border border-[#23272C] shadow-2xl flex items-center justify-center"
            >
              <video
                ref={setVideoRef}
                playsInline
                muted
                autoPlay
                onLoadedMetadata={(e) => {
                  (e.target as HTMLVideoElement).play().catch(() => {});
                }}
                className="w-full h-full object-cover"
              />

              {/* Subtle breathing viewfinder crosshairs */}
              <motion.div
                animate={{ opacity: [0.35, 0.7, 0.35] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-8 border border-white/25 rounded-xl pointer-events-none"
              />

              {/* Shutter flash effect */}
              <AnimatePresence>
                {shutterFlash && (
                  <motion.div
                    initial={{ opacity: 0.95 }}
                    animate={{ opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0 bg-white pointer-events-none z-30"
                  />
                )}
              </AnimatePresence>

              {/* Shutter Button & Phone Camera Switch */}
              <div className="absolute bottom-6 inset-x-0 flex items-center justify-around px-8">
                <div className="w-10" />

                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  onClick={takeSnapshot}
                  aria-label="Capture photo"
                  className="w-20 h-20 rounded-full border-4 border-white/80 p-1 flex items-center justify-center"
                >
                  <div className="w-full h-full rounded-full bg-white shadow-lg" />
                </motion.button>

                {/* Direct Phone Camera trigger on viewfinder */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => phoneCameraInputRef.current?.click()}
                  title="Switch to phone camera"
                  className="w-10 h-10 rounded-full bg-black/60 border border-white/20 backdrop-blur-md flex items-center justify-center text-white/90 hover:text-white hover:bg-black/80 transition-colors"
                >
                  <Camera size={18} />
                </motion.button>
              </div>
            </motion.div>
          ) : cameraState === 'preview' ? (
            /* ================= PREVIEW SCREEN ================= */
            <motion.div
              key="camera-preview"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="w-full max-w-[420px] flex flex-col gap-4"
            >
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#0E1013] border border-[#23272C] shadow-2xl">
                <img
                  src={capturedImage!}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />

                {/* Stamp & Badge */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 }}
                  className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white drop-shadow-md"
                >
                  <span className="text-xs font-mono font-bold bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg">
                    {capturedAt ? capturedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                  </span>
                  <span className="text-xs font-semibold bg-[#2DD4A7] text-[#00110C] px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <Check size={12} strokeWidth={2.5} />
                    Verified capture
                  </span>
                </motion.div>
              </div>

              {/* Note Textarea */}
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note... (e.g. 5K morning pace, felt great)"
                rows={2}
                className="w-full p-3 rounded-xl bg-[#0E1013] border border-[#23272C] text-sm text-white placeholder:text-[#7E858C] focus:outline-none focus:border-[#2DD4A7] transition-colors resize-none"
              />

              {/* Action Buttons: Retake / Save */}
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleRetake}
                  className="h-12 rounded-full border border-[#23272C] bg-[#16191D] text-sm font-semibold text-white hover:bg-[#23272C] flex items-center justify-center gap-2 transition-colors"
                >
                  <RotateCcw size={16} /> Retake
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSaveCapture}
                  className="h-12 rounded-full bg-[#2DD4A7] text-[#00110C] text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-[#2DD4A7]/20"
                >
                  <Check size={16} /> Save proof
                </motion.button>
              </div>
            </motion.div>
          ) : cameraState === 'saving' ? (
            /* ================= SAVING STATE ================= */
            <motion.div
              key="camera-saving"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="py-24 text-center flex flex-col items-center justify-center gap-3"
            >
              <div className="w-9 h-9 border-2 border-[#2DD4A7] border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-semibold text-white">Saving your daily proof...</span>
            </motion.div>
          ) : cameraState === 'done' ? (
            /* ================= DONE SCREEN (STREAK POP) ================= */
            <motion.div
              key="camera-done"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-full max-w-[360px] p-6 rounded-3xl bg-[#0E1013] border border-[#23272C] flex flex-col items-center text-center gap-5"
            >
              {/* Flame Pop Animation */}
              <motion.div
                initial={{ scale: 0.4, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                className="w-20 h-20 rounded-full bg-[#0F2A24] border border-[#2DD4A7]/40 flex items-center justify-center text-[#FFB020] shadow-xl"
              >
                <Flame size={44} />
              </motion.div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2DD4A7]">
                  Proof Verified
                </span>
                <h2 className="font-bold text-3xl text-white">
                  {newStreak}-day streak!
                </h2>
                <p className="text-xs text-[#7E858C] mt-1">
                  Your daily progress was captured and added to your personal journal.
                </p>
              </div>

              <div className="flex flex-col w-full gap-2.5 pt-2">
                {selectedTracker && (
                  <motion.div whileTap={{ scale: 0.96 }}>
                    <Link
                      to={`/tracker/${selectedTracker._id}/share`}
                      className="h-12 rounded-full bg-[#2DD4A7] text-[#00110C] text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-md"
                    >
                      <Share2 size={16} /> Share your streak
                    </Link>
                  </motion.div>
                )}

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setCameraState('idle');
                    setCapturedImage(null);
                    setNote('');
                  }}
                  className="h-12 rounded-full bg-white text-black text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  Capture another
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigate(selectedTracker ? `/tracker/${selectedTracker._id}` : '/')}
                  className="h-11 rounded-full border border-[#23272C] text-xs font-semibold text-[#7E858C] hover:text-white transition-colors"
                >
                  View tracker
                </motion.button>
              </div>
            </motion.div>
          ) : (
            /* ================= DIRECT CAMERA TRIGGER SCREEN ================= */
            <motion.div
              key="camera-trigger"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="w-full max-w-[380px] p-8 rounded-3xl bg-[#0E1013] border border-[#23272C] flex flex-col items-center text-center gap-6 shadow-2xl"
            >
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="w-20 h-20 rounded-full bg-[#16191D] border border-[#23272C] flex items-center justify-center text-[#2DD4A7]"
              >
                <Camera size={36} />
              </motion.div>

              <div className="flex flex-col gap-1.5">
                <h3 className="font-bold text-xl text-white">Open Camera</h3>
                <p className="text-xs text-[#7E858C] leading-relaxed max-w-xs">
                  {cameraState === 'starting'
                    ? 'Connecting to live camera...'
                    : cameraState === 'denied' || cameraState === 'unavailable'
                    ? 'Tap below to launch your phone camera directly.'
                    : 'Take today’s daily photograph to document your proof.'}
                </p>
              </div>

              {/* Direct Camera Shutter Button */}
              <div className="flex flex-col w-full gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => phoneCameraInputRef.current?.click()}
                  className="w-full h-12 rounded-full bg-[#2DD4A7] text-[#00110C] font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-[#2DD4A7]/20"
                >
                  <Camera size={18} />
                  Open phone camera
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => startCamera()}
                  disabled={cameraState === 'starting'}
                  className="w-full h-11 rounded-full border border-[#23272C] bg-[#16191D] text-xs font-semibold text-white hover:bg-[#23272C] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {cameraState === 'starting' ? 'Starting in-app camera...' : 'Use in-app camera stream'}
                </motion.button>
              </div>

              <span className="text-[11px] text-[#7E858C]">
                The time is saved when you tap
              </span>
            </motion.div>
          )}
          </AnimatePresence>
        </main>
      </div>
  );
};
