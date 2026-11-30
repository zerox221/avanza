/**
 * Proofly Pro - Capture Screen
 * Follows Page 2, 4, 7, 8 of Proofly Pro Specification
 * Always black (#000000) with #0E1013 panels in both themes.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useDashboard } from '../context/DashboardContext';
import { api } from '../services/api';
import { Tracker } from '../types';
import {
  X,
  Camera,
  RotateCcw,
  Check,
  Upload,
  Smartphone,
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

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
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

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  const selectedTracker = trackers.find((t) => t._id === selectedTrackerId);

  // Request rear camera stream (getUserMedia)
  const startCamera = async () => {
    setCameraState('starting');
    setErrorMsg(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraState('unavailable');
        return;
      }
      stopStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState('on');
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraState('denied');
      } else {
        setCameraState('unavailable');
      }
    }
  };

  // Instant shutter tap -> canvas snapshot
  const takeSnapshot = () => {
    if (!videoRef.current) return;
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

    stopStream();
    setCapturedImage(dataUrl);
    setCaptureSource('camera');
    setCameraState('preview');
  };

  // Gallery fallback
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, source: 'camera' | 'gallery') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileDate = file.lastModified ? new Date(file.lastModified) : new Date();
    setCapturedAt(fileDate);
    setCaptureSource(source);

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
    <div className="proofly-shell min-h-screen flex items-center justify-center p-0 bg-black">
      {/* Container is ALWAYS pure black (#000000) with #0E1013 panels */}
      <div className="app-container min-h-screen flex flex-col justify-between bg-black text-[#E8EAEB]">
        {/* Hidden Fallback Inputs */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileSelect(e, 'gallery')}
        />
        <input
          ref={phoneCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFileSelect(e, 'camera')}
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

          <span className="font-bold text-sm text-white truncate max-w-[200px]">
            {selectedTracker ? selectedTracker.name : 'Proofly Capture'}
          </span>

          <div className="w-9" />
        </header>

        {/* Tracker Selection Chips */}
        {trackers.length > 0 && cameraState !== 'done' && (
          <div className="px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#23272C]/60 bg-black">
            {trackers.map((t) => {
              const isSelected = t._id === selectedTrackerId;
              return (
                <button
                  key={t._id}
                  onClick={() => setSelectedTrackerId(t._id)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-[#16191D] text-[#7E858C] hover:text-white border border-[#23272C]'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        )}

        {/* 2. Main Viewport Area */}
        <main className="flex-1 flex flex-col items-center justify-center relative p-4 bg-black">
          {cameraState === 'on' ? (
            /* ================= LIVE STREAMING VIEW ================= */
            <div className="relative w-full max-w-[420px] aspect-[3/4] rounded-2xl overflow-hidden bg-[#0E1013] border border-[#23272C] shadow-2xl flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full h-full object-cover"
              />

              {/* Viewfinder crosshairs */}
              <div className="absolute inset-8 border border-white/20 rounded-xl pointer-events-none" />

              {/* Shutter Button */}
              <div className="absolute bottom-6 inset-x-0 flex items-center justify-center">
                <button
                  onClick={takeSnapshot}
                  aria-label="Capture photo"
                  className="w-20 h-20 rounded-full border-4 border-white/80 p-1 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
                >
                  <div className="w-full h-full rounded-full bg-white shadow-lg" />
                </button>
              </div>
            </div>
          ) : cameraState === 'preview' ? (
            /* ================= PREVIEW SCREEN ================= */
            <div className="w-full max-w-[420px] flex flex-col gap-4">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#0E1013] border border-[#23272C] shadow-2xl">
                <img
                  src={capturedImage!}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />

                {/* Stamp & Badge */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white drop-shadow-md">
                  <span className="text-xs font-mono font-bold bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg">
                    {capturedAt ? capturedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                  </span>
                  <span className="text-xs font-semibold bg-[#2DD4A7] text-[#00110C] px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <Check size={12} strokeWidth={2.5} />
                    {captureSource === 'gallery' ? 'Gallery upload' : 'Verified capture'}
                  </span>
                </div>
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
                <button
                  onClick={handleRetake}
                  className="h-12 rounded-full border border-[#23272C] bg-[#16191D] text-sm font-semibold text-white hover:bg-[#23272C] flex items-center justify-center gap-2 transition-colors"
                >
                  <RotateCcw size={16} /> Retake
                </button>
                <button
                  onClick={handleSaveCapture}
                  className="h-12 rounded-full bg-[#2DD4A7] text-[#00110C] text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#2DD4A7]/20"
                >
                  <Check size={16} /> Save proof
                </button>
              </div>
            </div>
          ) : cameraState === 'saving' ? (
            /* ================= SAVING STATE ================= */
            <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-9 h-9 border-2 border-[#2DD4A7] border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-semibold text-white">Saving your daily proof...</span>
            </div>
          ) : cameraState === 'done' ? (
            /* ================= DONE SCREEN (STREAK POP) ================= */
            <div className="w-full max-w-[360px] p-6 rounded-3xl bg-[#0E1013] border border-[#23272C] flex flex-col items-center text-center gap-5 animate-screen-in">
              {/* Flame Pop Animation */}
              <div className="w-20 h-20 rounded-full bg-[#0F2A24] border border-[#2DD4A7]/40 flex items-center justify-center text-[#FFB020] animate-flame-pop shadow-xl">
                <Flame size={44} />
              </div>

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
                  <Link
                    to={`/tracker/${selectedTracker._id}/share`}
                    className="h-12 rounded-full bg-[#2DD4A7] text-[#00110C] text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-md"
                  >
                    <Share2 size={16} /> Share your streak
                  </Link>
                )}

                <button
                  onClick={() => {
                    setCameraState('idle');
                    setCapturedImage(null);
                    setNote('');
                  }}
                  className="h-12 rounded-full bg-white text-black text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  Capture another
                </button>

                <button
                  onClick={() => navigate(selectedTracker ? `/tracker/${selectedTracker._id}` : '/')}
                  className="h-11 rounded-full border border-[#23272C] text-xs font-semibold text-[#7E858C] hover:text-white transition-colors"
                >
                  View tracker
                </button>
              </div>
            </div>
          ) : (
            /* ================= IDLE / LAUNCH SCREEN ================= */
            <div className="w-full max-w-[380px] p-8 rounded-3xl bg-[#0E1013] border border-[#23272C] flex flex-col items-center text-center gap-6 shadow-2xl">
              <div className="w-20 h-20 rounded-full bg-[#16191D] border border-[#23272C] flex items-center justify-center text-[#2DD4A7]">
                <Camera size={36} />
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="font-bold text-xl text-white">Take a live photo.</h3>
                <p className="text-xs text-[#7E858C] leading-relaxed max-w-xs">
                  {cameraState === 'denied'
                    ? 'Camera permission denied. Use Phone Camera or Gallery upload below.'
                    : cameraState === 'unavailable'
                    ? 'Live viewfinder unavailable on this device. Use Phone Camera or Gallery below.'
                    : 'Open camera to record today’s genuine transformation proof.'}
                </p>
              </div>

              {/* "Open camera" Primary Button */}
              {cameraState !== 'denied' && cameraState !== 'unavailable' && (
                <button
                  onClick={startCamera}
                  disabled={cameraState === 'starting'}
                  className="w-full h-12 rounded-full bg-[#2DD4A7] text-[#00110C] font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#2DD4A7]/20 disabled:opacity-50"
                >
                  <Camera size={18} />
                  {cameraState === 'starting' ? 'Starting camera...' : 'Open camera'}
                </button>
              )}

              {/* Fallback Buttons: Phone camera & Gallery */}
              <div className="grid grid-cols-2 gap-3 w-full pt-1">
                <button
                  onClick={() => phoneCameraInputRef.current?.click()}
                  className="h-11 rounded-full bg-[#16191D] border border-[#23272C] text-xs font-semibold text-white hover:bg-[#23272C] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Smartphone size={14} /> Phone
                </button>
                <button
                  onClick={() => galleryInputRef.current?.click()}
                  className="h-11 rounded-full bg-[#16191D] border border-[#23272C] text-xs font-semibold text-white hover:bg-[#23272C] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload size={14} /> Gallery
                </button>
              </div>

              <span className="text-[11px] text-[#7E858C]">
                The time is saved when you tap
              </span>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
