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
  UploadCloud,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Share2,
  Calendar,
  AlertCircle,
  Flame,
} from 'lucide-react';

export const CapturePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { trackers: contextTrackers, refreshDashboard, markTrackerCapturedLocally } = useDashboard();

  const [trackers, setTrackers] = useState<Tracker[]>(contextTrackers || []);
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>(
    (location.state as any)?.trackerId || ''
  );
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [captureSource, setCaptureSource] = useState<'camera' | 'gallery'>('camera');
  const [capturedAt, setCapturedAt] = useState<Date | null>(null);
  const [note, setNote] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [savedData, setSavedData] = useState<any | null>(null);
  const [showSuccessAlert, setShowSuccessAlert] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const phoneCameraInputRef = useRef<HTMLInputElement>(null);

  // Sync trackers from context or fetch
  useEffect(() => {
    if (contextTrackers && contextTrackers.length > 0) {
      setTrackers(contextTrackers);
      if (!selectedTrackerId) {
        const uncaptured = contextTrackers.find((t) => !t.todayCaptured);
        setSelectedTrackerId(uncaptured ? uncaptured._id : contextTrackers[0]._id);
      }
    } else {
      async function loadTrackers() {
        try {
          setLoading(true);
          const res = await api.getTrackers();
          if (res.success && res.data) {
            setTrackers(res.data);
            if (!selectedTrackerId && res.data.length > 0) {
              const uncaptured = res.data.find((t: any) => !t.todayCaptured);
              setSelectedTrackerId(uncaptured ? uncaptured._id : res.data[0]._id);
            }
          }
        } catch (err) {
          console.error('Failed to load trackers for capture:', err);
        } finally {
          setLoading(false);
        }
      }
      loadTrackers();
    }
  }, [contextTrackers, selectedTrackerId]);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async (facing: 'environment' | 'user' = facingMode) => {
    setError(null);
    stopCamera();
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      setError('Live camera access unavailable. You can use Phone Camera or upload below.');
      setCameraActive(false);
    }
  };

  const handleShutter = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    setCapturedImage(dataUrl);
    setCaptureSource('camera');
    setCapturedAt(new Date());
    stopCamera();
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedAt(null);
    setSavedData(null);
    setError(null);
    startCamera(facingMode);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>, source: 'camera' | 'gallery') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileTakenDate = file.lastModified ? new Date(file.lastModified) : new Date();
    const reader = new FileReader();
    reader.onload = () => {
      setCapturedImage(reader.result as string);
      setCaptureSource(source);
      setCapturedAt(fileTakenDate);
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  const handleSavePhoto = async () => {
    if (!capturedImage || !selectedTrackerId) return;
    setError(null);
    setSaving(true);
    try {
      const res = await api.captureLivePhoto(selectedTrackerId, {
        imageBase64: capturedImage,
        note: note.trim(),
        metadata: {
          cameraFacing: facingMode,
        },
      });

      if (res.success) {
        setSavedData(res.data);
        setShowSuccessAlert(true);
        markTrackerCapturedLocally(selectedTrackerId, res.data);
        try {
          confetti({
            particleCount: 90,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#2547E8', '#C6F04A', '#5F31C4', '#FFFFFF'],
          });
        } catch (e) {}
        refreshDashboard(true);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save daily photograph.');
    } finally {
      setSaving(false);
    }
  };

  const currentTracker = trackers.find((t) => t._id === selectedTrackerId);

  // If user has zero trackers, guide them to create one
  if (!loading && trackers.length === 0) {
    return (
      <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex flex-col justify-between max-w-[480px] mx-auto p-5 select-none">
        <header className="flex justify-between items-center py-2">
          <button
            onClick={() => navigate(-1)}
            aria-label="Close"
            className="w-10 h-10 rounded-full bg-[#17191E] border border-[#2A2D35] flex items-center justify-center text-[#EEF0F2] hover:bg-[#22252C] transition-colors"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex flex-col items-center gap-4 text-center my-auto">
          <div className="w-16 h-16 rounded-2xl bg-[#22252C] flex items-center justify-center text-[#8FA3FF]">
            <Camera size={32} />
          </div>
          <div className="flex flex-col gap-1 max-w-xs">
            <h2 className="font-sora font-bold text-xl text-white">
              Create a Tracker First
            </h2>
            <p className="text-xs text-[#A3ACB8] leading-relaxed">
              To record daily visual proof, create an active journey (e.g. Skincare, Fitness, Habits).
            </p>
          </div>
          <Link
            to="/create"
            className="mt-2 px-6 h-12 rounded-xl bg-[#2547E8] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#2547E8]/30 hover:scale-105 active:scale-95 transition-all"
          >
            Create your first tracker
          </Link>
        </div>
        <div />
      </div>
    );
  }

  const isAlreadyCapturedToday = currentTracker?.todayCaptured;

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex flex-col justify-between max-w-[480px] mx-auto relative select-none">
      {/* Top Header with Sticky 40x40 Close Button & Tracker Chips */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-30 sticky top-0 bg-[#101114]">
        <button
          onClick={() => navigate(-1)}
          aria-label="Close"
          className="w-10 h-10 rounded-full bg-[#17191E] border border-[#2A2D35] flex items-center justify-center text-[#EEF0F2] hover:bg-[#22252C] transition-colors"
        >
          <X size={20} />
        </button>

        <span className="font-sora font-bold text-sm text-[#EEF0F2]">
          {savedData ? 'Proof Saved' : 'Daily Capture'}
        </span>

        <div className="w-10" />
      </header>

      {/* Tracker Chips Row */}
      {!savedData && (
        <div className="px-4 py-2 flex gap-2 overflow-x-auto scrollbar-none">
          {trackers.map((t) => {
            const isSelected = t._id === selectedTrackerId;
            return (
              <button
                key={t._id}
                onClick={() => {
                  setSelectedTrackerId(t._id);
                  setError(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-[#2547E8] text-white shadow-md shadow-[#2547E8]/30'
                    : 'bg-[#17191E] border border-[#2A2D35] text-[#A3ACB8] hover:text-[#EEF0F2]'
                }`}
              >
                {t.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 px-4 py-2 flex flex-col justify-center items-center">
        {/* State 1: Saved Done Screen */}
        {savedData ? (
          <div className="w-full flex flex-col items-center gap-5 text-center my-auto animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#C6F04A]/20 text-[#C6F04A] flex items-center justify-center shadow-lg shadow-[#C6F04A]/20">
              <Check size={36} strokeWidth={2.8} />
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="font-sora font-bold text-2xl text-white">
                Saved! Proof Recorded
              </h2>
              <p className="text-xs text-[#A3ACB8]">
                {savedData.formattedDate || 'Today'} • Day {savedData.dayNumber || 1}
              </p>
            </div>

            {/* Preview of captured image */}
            <div className="w-48 h-48 rounded-2xl overflow-hidden border border-[#2A2D35] shadow-xl relative">
              <img src={capturedImage || ''} alt="Saved Proof" className="w-full h-full object-cover" />
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/70 text-[10px] text-[#C6F04A] font-bold">
                ✓ Verified
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2.5 w-full max-w-xs mt-2">
              <Link
                to={`/tracker/${selectedTrackerId}/share`}
                className="h-12 rounded-xl bg-[#C6F04A] text-[#101114] font-bold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-[#C6F04A]/25"
              >
                <Share2 size={16} /> Share your streak
              </Link>

              <button
                onClick={handleRetake}
                className="h-12 rounded-xl bg-[#17191E] border border-[#2A2D35] text-white font-semibold text-xs hover:bg-[#22252C] transition-colors"
              >
                Capture another journey
              </button>

              <Link
                to={`/tracker/${selectedTrackerId}`}
                className="text-xs font-semibold text-[#8FA3FF] hover:underline mt-1"
              >
                View tracker details →
              </Link>
            </div>
          </div>
        ) : capturedImage ? (
          /* State 2: Preview Screen with timestamp stamp + badge + note */
          <div className="w-full flex flex-col gap-4 animate-fade-in">
            <div className="relative w-full aspect-[4/5] rounded-[24px] overflow-hidden border border-[#2A2D35] bg-black shadow-2xl">
              <img src={capturedImage} alt="Preview" className="w-full h-full object-cover" />

              {/* Watermark & Verified Badge */}
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-mono font-bold text-white flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#C6F04A]" />
                {captureSource === 'gallery' ? 'Gallery upload' : 'Verified capture'}
              </div>

              <div className="absolute bottom-3 inset-x-3 p-3 rounded-xl bg-black/75 backdrop-blur-md text-white flex justify-between items-center text-xs">
                <span className="font-mono text-[#C6F04A]">
                  {capturedAt ? capturedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live'}
                </span>
                <span className="font-sora font-semibold">
                  {currentTracker?.name || 'Journey Proof'}
                </span>
              </div>
            </div>

            {/* Note input */}
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add an optional personal note..."
              className="w-full h-12 px-4 rounded-xl bg-[#17191E] border border-[#2A2D35] text-sm text-white placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
            />

            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Action Buttons: Retake / Save */}
            <div className="grid grid-cols-2 gap-3 mt-1">
              <button
                onClick={handleRetake}
                disabled={saving}
                className="h-12 rounded-xl bg-[#17191E] border border-[#2A2D35] text-white font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-[#22252C]"
              >
                <RotateCcw size={15} /> Retake
              </button>

              <button
                onClick={handleSavePhoto}
                disabled={saving}
                className="h-12 rounded-xl bg-[#2547E8] text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-[#2547E8]/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
              >
                {saving ? (
                  <span className="font-mono text-xs animate-pulse">Saving proof...</span>
                ) : (
                  <>
                    <Check size={16} /> Save photo
                  </>
                )}
              </button>
            </div>
          </div>
        ) : isAlreadyCapturedToday ? (
          /* State 3: Today Already Captured for this Tracker */
          <div className="w-full flex flex-col items-center gap-5 text-center my-auto p-6 bg-[#17191E] border border-[#2A2D35] rounded-3xl animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#C6F04A]/15 text-[#C6F04A] flex items-center justify-center shadow-lg shadow-[#C6F04A]/20">
              <Check size={32} strokeWidth={2.8} />
            </div>

            <div className="flex flex-col gap-1 max-w-xs">
              <h3 className="font-sora font-bold text-xl text-white">
                Today's Progress Captured ✓
              </h3>
              <p className="text-xs text-[#A3ACB8] leading-relaxed">
                You have already captured today's photo for <strong className="text-white">{currentTracker?.name}</strong>. Your next capture unlocks tomorrow.
              </p>
            </div>

            <div className="flex flex-col gap-2 w-full max-w-xs mt-2">
              <Link
                to={`/tracker/${selectedTrackerId}`}
                className="h-12 rounded-xl bg-[#2547E8] text-white font-bold text-xs flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-md shadow-[#2547E8]/25"
              >
                View tracker progress →
              </Link>

              {trackers.some((t) => !t.todayCaptured && t._id !== selectedTrackerId) && (
                <button
                  onClick={() => {
                    const uncaptured = trackers.find((t) => !t.todayCaptured && t._id !== selectedTrackerId);
                    if (uncaptured) setSelectedTrackerId(uncaptured._id);
                  }}
                  className="h-12 rounded-xl bg-[#22252C] border border-[#2A2D35] text-white font-semibold text-xs hover:bg-[#2A2D35] transition-colors"
                >
                  Capture for another tracker
                </button>
              )}
            </div>
          </div>
        ) : (
          /* State 4: Live Camera Viewport or Open Camera CTA */
          <div className="w-full flex flex-col items-center gap-4">
            <div className="relative w-full aspect-[4/5] rounded-[24px] overflow-hidden bg-[#17191E] border border-[#2A2D35] flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />

              {!cameraActive && (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-[#22252C] flex items-center justify-center text-[#8FA3FF]">
                    <Camera size={32} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-sora font-bold text-base text-white">
                      Live Camera Capture
                    </span>
                    <p className="text-xs text-[#A3ACB8] max-w-[240px]">
                      Capture real-time visual proof. Timestamp is generated at the moment of the tap.
                    </p>
                  </div>
                  <button
                    onClick={() => startCamera('environment')}
                    className="mt-2 px-6 h-11 rounded-xl bg-[#2547E8] text-white text-xs font-bold shadow-md shadow-[#2547E8]/30 hover:scale-105 active:scale-95 transition-all"
                  >
                    Open camera
                  </button>
                </div>
              )}

              {/* Camera Framing Guides */}
              {cameraActive && (
                <div className="absolute inset-6 border border-white/20 rounded-2xl pointer-events-none flex flex-col justify-between p-2">
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-t-2 border-l-2 border-[#C6F04A]" />
                    <div className="w-4 h-4 border-t-2 border-r-2 border-[#C6F04A]" />
                  </div>
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-b-2 border-l-2 border-[#C6F04A]" />
                    <div className="w-4 h-4 border-b-2 border-r-2 border-[#C6F04A]" />
                  </div>
                </div>
              )}
            </div>

            {error && (
              <span className="text-xs text-amber-400 text-center px-4 font-mono">
                {error}
              </span>
            )}

            {/* Bottom Controls */}
            <div className="w-full flex items-center justify-around py-4">
              {/* Phone Camera fallback */}
              <label className="flex flex-col items-center gap-1 cursor-pointer group">
                <div className="w-11 h-11 rounded-full bg-[#17191E] border border-[#2A2D35] flex items-center justify-center text-[#A3ACB8] group-hover:text-white transition-colors">
                  <Camera size={18} />
                </div>
                <span className="text-[10px] text-[#A3ACB8]">Phone</span>
                <input
                  ref={phoneCameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFileInput(e, 'camera')}
                />
              </label>

              {/* Big Shutter Button */}
              {cameraActive ? (
                <button
                  onClick={handleShutter}
                  aria-label="Take Photo"
                  className="w-18 h-18 rounded-full border-4 border-white flex items-center justify-center p-1 hover:scale-105 active:scale-95 transition-transform"
                >
                  <div className="w-full h-full rounded-full bg-white active:bg-[#C6F04A] transition-colors" />
                </button>
              ) : (
                <button
                  onClick={() => startCamera('environment')}
                  aria-label="Start Camera"
                  className="w-16 h-16 rounded-full bg-[#2547E8] text-white flex items-center justify-center shadow-lg shadow-[#2547E8]/30 hover:scale-105 active:scale-95 transition-transform"
                >
                  <Camera size={26} />
                </button>
              )}

              {/* Gallery fallback */}
              <label className="flex flex-col items-center gap-1 cursor-pointer group">
                <div className="w-11 h-11 rounded-full bg-[#17191E] border border-[#2A2D35] flex items-center justify-center text-[#A3ACB8] group-hover:text-white transition-colors">
                  <UploadCloud size={18} />
                </div>
                <span className="text-[10px] text-[#A3ACB8]">Gallery</span>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileInput(e, 'gallery')}
                />
              </label>
            </div>

            <span className="text-[11px] text-[#55606D] font-mono -mt-2">
              Time is saved when you tap
            </span>
          </div>
        )}
      </main>

      {/* Proof Capture Celebration Alert Box */}
      {showSuccessAlert && savedData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-sm rounded-[28px] bg-[#16181D] border border-[#2A2E37] p-6 shadow-2xl flex flex-col items-center text-center gap-4 relative">
            <button
              onClick={() => setShowSuccessAlert(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#23262D] text-[#8E99A8] hover:text-white flex items-center justify-center transition-colors"
            >
              <X size={16} />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-[#C6F04A]/20 border border-[#C6F04A]/30 flex items-center justify-center text-[#C6F04A] shadow-lg shadow-[#C6F04A]/10 mt-2">
              <Check size={36} strokeWidth={3} />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C6F04A]">
                PROOF VERIFIED & RECORDED
              </span>
              <h3 className="font-sora font-bold text-xl text-white">
                Day {savedData?.dayNumber || 1} Captured!
              </h3>
              <p className="text-xs text-[#8E99A8] leading-relaxed">
                Your photograph for <strong className="text-white">{currentTracker?.name}</strong> has been secured in the Cloudinary vault.
              </p>
            </div>

            {/* Streak Highlight Pill */}
            <div className="w-full py-2.5 px-4 rounded-xl bg-[#2547E8]/15 border border-[#2547E8]/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame size={18} className="text-[#C6F04A]" />
                <span className="text-xs font-semibold text-white">Current Streak</span>
              </div>
              <span className="text-xs font-mono font-bold text-[#C6F04A]">
                {Math.max(1, (currentTracker?.currentStreak || 0) + 1)} DAYS
              </span>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2.5 w-full mt-1">
              <Link
                to={`/tracker/${selectedTrackerId}/share`}
                className="h-11 rounded-xl bg-[#C6F04A] hover:bg-[#b5e03e] text-[#101114] text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#C6F04A]/20 active:scale-95 transition-all"
              >
                <Share2 size={15} />
                <span>Share Streak</span>
              </Link>

              <button
                onClick={() => {
                  setShowSuccessAlert(false);
                  navigate('/home');
                }}
                className="h-11 rounded-xl bg-[#2547E8] hover:bg-[#1f3bc9] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#2547E8]/25 active:scale-95 transition-all"
              >
                <span>Dashboard</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
