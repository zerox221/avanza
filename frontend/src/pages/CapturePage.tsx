/**
 * Proofly - Capture Screen
 * Exact match to Proofly.dc.html Capture screen:
 * - Always #1B1C18 dark background with #F3F0DD text
 * - 430px rounded-36px live viewfinder + pulsing Live pill + bobbing Buddy prompt
 * - Phone cam (capture="environment") + 82px shutter ring + Gallery upload
 * - Shutter curtain + flash animation (.shw)
 * - Done screen with CSS confetti, wiggling Buddy + "GOOD JOB!" speech bubble + "Streak +1"
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboard } from '../context/DashboardContext';
import { api, getImageUrl } from '../services/api';
import { ProoflyBuddy, SpeechBubble, getBuddyIndex } from '../components/common/ProoflyBuddy';
import { ProoflyLoadingScreen, ProoflyImage } from '../components/common/ProoflyLoading';
import { X_SPRING, X_SOFT_SPRING, X_EASE, XToastPill } from '../components/common/MotionPrimitives';
import { Tracker, Photo } from '../types';

export const CapturePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { trackers: contextTrackers, refreshDashboard, markTrackerCapturedLocally } = useDashboard();

  const [trackers, setTrackers] = useState<Tracker[]>(contextTrackers || []);
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>(
    (location.state as any)?.trackerId || ''
  );

  // Camera states: idle | starting | on | denied | unavailable
  const [camStatus, setCamStatus] = useState<'idle' | 'starting' | 'on' | 'denied' | 'unavailable'>('idle');
  // Capture stages: live | preview | saving | done | already_uploaded
  const [stage, setStage] = useState<'live' | 'preview' | 'saving' | 'done' | 'already_uploaded'>('live');
  const [alreadyUploadedPhoto, setAlreadyUploadedPhoto] = useState<Photo | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [captureSource, setCaptureSource] = useState<'camera' | 'gallery'>('camera');
  const [capturedAt, setCapturedAt] = useState<Date | null>(null);
  const [note, setNote] = useState<string>('');
  const [newStreak, setNewStreak] = useState<number>(1);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const localTodayStr = useMemo(() => new Intl.DateTimeFormat('en-CA').format(new Date()), []);

  const isTrackerDoneToday = (t?: Tracker | null) => {
    if (!t) return false;
    return Boolean(
      t.todayCaptured ||
        t.todayPhoto ||
        (t.latestPhoto &&
          (t.latestPhoto.captureDateStr === localTodayStr ||
            (t.latestPhoto.capturedAt &&
              new Date(t.latestPhoto.capturedAt).toLocaleDateString('en-CA') === localTodayStr)))
    );
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  useEffect(() => {
    if (contextTrackers && contextTrackers.length > 0) {
      setTrackers(contextTrackers);
      if (!selectedTrackerId) {
        const uncaptured = contextTrackers.find((t) => !isTrackerDoneToday(t));
        setSelectedTrackerId(uncaptured ? uncaptured._id : contextTrackers[0]._id);
      }
    } else {
      api.getTrackers().then((res) => {
        if (res.success && res.data) {
          setTrackers(res.data);
          if (!selectedTrackerId && res.data.length > 0) {
            const uncaptured = res.data.find((t) => !isTrackerDoneToday(t));
            setSelectedTrackerId(uncaptured ? uncaptured._id : res.data[0]._id);
          }
        }
      });
    }
  }, [contextTrackers, selectedTrackerId]);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const selectedTracker = trackers.find((t) => t._id === selectedTrackerId) || trackers[0];
  const buddyVariant = getBuddyIndex(selectedTracker);

  // Check if the selected tracker already has today's photo uploaded
  useEffect(() => {
    if (!selectedTracker?._id) return;
    if (stage === 'done' || stage === 'saving') return;

    if (isTrackerDoneToday(selectedTracker)) {
      stopStream();
      setAlreadyUploadedPhoto(selectedTracker.todayPhoto || selectedTracker.latestPhoto || null);
      setStage('already_uploaded');
      return;
    }

    let active = true;
    api
      .getTodayStatus(selectedTracker._id)
      .then((res) => {
        if (!active) return;
        if (res.todayCaptured) {
          stopStream();
          setAlreadyUploadedPhoto(res.todayPhoto || selectedTracker.latestPhoto || null);
          setStage('already_uploaded');
        } else if (stage === 'already_uploaded') {
          setAlreadyUploadedPhoto(null);
          setStage('live');
          startCamera();
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [selectedTracker?._id]);

  useEffect(() => {
    if (!isTrackerDoneToday(selectedTracker)) {
      startCamera();
    }
    return () => stopStream();
  }, []);

  useEffect(() => {
    if (camStatus === 'on' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camStatus]);

  const setVideoRef = (node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node && streamRef.current) {
      node.srcObject = streamRef.current;
      node.play().catch(() => {});
    }
  };

  const handleSelectTracker = (t: Tracker) => {
    setSelectedTrackerId(t._id);
    if (isTrackerDoneToday(t)) {
      stopStream();
      setAlreadyUploadedPhoto(t.todayPhoto || t.latestPhoto || null);
      setStage('already_uploaded');
    } else {
      setAlreadyUploadedPhoto(null);
      setCapturedImage(null);
      setNote('');
      setStage('live');
      startCamera();
    }
  };

  const startCamera = async () => {
    setCamStatus('starting');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCamStatus('unavailable');
        return;
      }
      stopStream();
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch (err2: any) {
          if (err2?.name === 'NotAllowedError' || err2?.name === 'PermissionDeniedError') {
            setCamStatus('denied');
          } else {
            setCamStatus('unavailable');
          }
          return;
        }
      }
      if (!stream) {
        setCamStatus('unavailable');
        return;
      }
      streamRef.current = stream;
      setCamStatus('on');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCamStatus('denied');
      } else {
        setCamStatus('unavailable');
      }
    }
  };

  const takeSnapshot = () => {
    if (camStatus !== 'on' || !videoRef.current || !videoRef.current.videoWidth) {
      showToast('Tap Open camera first, or use Phone cam.');
      return;
    }
    try {
      navigator.vibrate && navigator.vibrate(30);
    } catch {}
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
      setStage('preview');
    }, 360);
  };

  const handleFileSelect = (src: 'camera' | 'gallery') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!selectedTracker) {
      showToast('Create a tracker first');
      return;
    }
    if (isTrackerDoneToday(selectedTracker)) {
      stopStream();
      setAlreadyUploadedPhoto(selectedTracker.todayPhoto || selectedTracker.latestPhoto || null);
      setStage('already_uploaded');
      showToast("Today's photo is already uploaded!");
      e.target.value = '';
      return;
    }
    const fileDate = src === 'camera' ? new Date() : new Date(file.lastModified || Date.now());
    setCapturedAt(fileDate);
    setCaptureSource(src);

    const reader = new FileReader();
    reader.onload = (event) => {
      setCapturedImage(event.target?.result as string);
      stopStream();
      setStage('preview');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCapture = async () => {
    if (!selectedTrackerId || !capturedImage) return;
    setStage('saving');

    const now = capturedAt || new Date();
    const captureDateStr = new Intl.DateTimeFormat('en-CA').format(now);
    const captureTimeStr = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(now);

    const current = selectedTracker?.currentStreak || 0;
    const updatedStreak = Math.max(1, current + 1);
    setNewStreak(updatedStreak);

    try {
      const res = await api.capturePhoto(selectedTrackerId, {
        imageDataUrl: capturedImage,
        capturedAt: now.toISOString(),
        captureDateStr,
        captureTimeStr,
        source: captureSource,
        note: note.trim(),
      });
      if (markTrackerCapturedLocally) {
        markTrackerCapturedLocally(selectedTrackerId, res?.photo || res?.data || {});
      }
      refreshDashboard(true);
      setStage('done');
    } catch (err: any) {
      if (err?.status === 409 || err?.data?.alreadyCaptured) {
        stopStream();
        setAlreadyUploadedPhoto(
          err?.data?.existingPhoto || selectedTracker?.todayPhoto || selectedTracker?.latestPhoto || null
        );
        setStage('already_uploaded');
        showToast("Today's photo is already uploaded!");
        refreshDashboard(true);
      } else {
        setStage('preview');
        showToast(err?.message || 'Failed to save photo. Please try again.');
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedAt(null);
    setNote('');
    setStage('live');
    startCamera();
  };

  const camMsg =
    camStatus === 'starting'
      ? 'Starting camera...'
      : camStatus === 'denied'
      ? 'Camera permission was denied. Allow camera access in your browser settings, or use Phone cam below.'
      : camStatus === 'unavailable'
      ? 'Camera is not available here. Use Phone cam below.'
      : 'Take a live photo. Your capture time is saved the moment you tap the shutter.';

  return (
    <div
      className="app-container min-h-screen box-border relative overflow-hidden"
      style={{
        background: '#1B1C18',
        color: '#F3F0DD',
        padding: '0 14px 28px',
      }}
    >
      {/* Sticky Header */}
      <header
        className="sticky top-0 z-20 flex justify-between items-center"
        style={{
          margin: '0 -14px',
          padding: 'calc(env(safe-area-inset-top, 0px) + 12px) 14px 10px',
          background: '#1B1C18',
        }}
      >
        <button
          type="button"
          className="cb"
          aria-label="Close"
          onClick={() => {
            stopStream();
            navigate(-1);
          }}
          style={{ background: 'rgba(255,255,255,.12)', color: '#F3F0DD' }}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="text-[15px] font-extrabold truncate px-2">
          {selectedTracker ? selectedTracker.name : 'Proofly Capture'}
        </div>

        <div className="w-[42px]" />
      </header>

      {/* ================= STAGE: LIVE ================= */}
      <AnimatePresence mode="wait" initial={false}>
      {stage === 'live' && (
        <motion.div
          key="stage-live"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: X_EASE }}
        >
          <div className="mt-1.5 h-[430px] rounded-[36px] bg-[#262721] relative overflow-hidden">
            <video
              ref={setVideoRef}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={(e) => {
                (e.target as HTMLVideoElement).play().catch(() => {});
              }}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: camStatus === 'on' ? 'block' : 'none',
              }}
            />

            {camStatus === 'on' ? (
              <div
                className="absolute right-3.5 top-3.5 px-3 py-1 rounded-full text-[12.5px] font-bold flex items-center gap-1.5"
                style={{ background: 'rgba(0,0,0,.55)' }}
              >
                <span className="w-2 h-2 rounded-full bg-[#FF5C7A] animate-pulse" />
                Live
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-7 gap-3.5">
                <ProoflyBuddy variant={0} size={92} withArms anim="bob" />
                <div className="text-[15.5px] leading-[1.5] text-[#CFCBB4] max-w-xs">
                  {camMsg}
                </div>
                {camStatus !== 'starting' && (
                  <button
                    type="button"
                    className="btn"
                    style={{ width: 'auto', padding: '0 26px', height: 48, background: '#4CBB5F', color: '#10200F' }}
                    onClick={startCamera}
                  >
                    {camStatus === 'idle' ? 'Open camera' : 'Try again'}
                  </button>
                )}
              </div>
            )}

            {shutterFlash && (
              <div className="shw">
                <div className="sht" />
                <div className="shb" />
                <div className="shf" />
              </div>
            )}
          </div>

          {/* Tracker Selection Chips */}
          {trackers.length > 0 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar mt-3.5">
              {trackers.map((t) => {
                const isSel = t._id === selectedTracker?._id;
                const done = isTrackerDoneToday(t);
                return (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => handleSelectTracker(t)}
                    className="chip"
                    style={{
                      background: isSel ? '#F3F0DD' : '#262721',
                      color: isSel ? '#1B1C18' : '#F3F0DD',
                    }}
                  >
                    {t.name}
                    {done ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          )}

          {/* Shutter & Phone Cam / Gallery Controls */}
          <div className="flex justify-around items-center mt-[22px]">
            <label
              className="w-[96px] h-12 rounded-full flex items-center justify-center text-[13.5px] font-bold cursor-pointer"
              style={{ background: 'rgba(255,255,255,.1)' }}
            >
              Phone cam
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect('camera')}
                className="hidden"
              />
            </label>

            <motion.button
              type="button"
              className="shut"
              aria-label="Take photo"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.85 }}
              transition={X_SPRING}
              onClick={takeSnapshot}
            />

            <label
              className="w-[96px] h-12 rounded-full flex items-center justify-center text-[13.5px] font-bold cursor-pointer"
              style={{ background: 'rgba(255,255,255,.1)' }}
            >
              Gallery
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect('gallery')}
                className="hidden"
              />
            </label>
          </div>

          <div className="text-center mt-4 text-[13px] text-[#A8A895]">
            The time is saved the moment you tap the shutter.
          </div>
        </motion.div>
      )}

      {/* ================= STAGE: PREVIEW ================= */}
      {stage === 'preview' && (
        <motion.div
          key="stage-preview"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={X_SOFT_SPRING}
        >
          <div className="mt-1.5 h-[360px] rounded-[36px] overflow-hidden relative bg-[#262721]">
            <img
              src={capturedImage!}
              alt="Captured proof"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute left-3 bottom-3 px-3.5 py-1.5 rounded-full text-[13px] font-semibold"
              style={{ background: 'rgba(27,28,24,.75)' }}
            >
              {captureSource === 'gallery' ? 'Photo taken ' : 'Captured '}
              {capturedAt
                ? capturedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                : 'Now'}
            </div>
            <div className="absolute right-3 top-3 px-3 py-1.5 rounded-full bg-[#4CBB5F] text-[#10200F] text-[12.5px] font-extrabold">
              {captureSource === 'gallery' ? 'Gallery upload' : 'Verified capture'}
            </div>
          </div>

          <textarea
            className="inp mt-3.5 resize-none"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)"
            style={{
              background: '#262721',
              borderColor: '#3B3C34',
              color: '#F3F0DD',
            }}
          />

          <div className="flex gap-2.5 mt-3.5">
            <button
              type="button"
              className="btn2 flex-1"
              style={{ color: '#F3F0DD', background: '#262721' }}
              onClick={handleRetake}
            >
              Retake
            </button>
            <motion.button
              type="button"
              className="btn flex-[2]"
              whileTap={{ scale: 0.96 }}
              transition={X_SPRING}
              style={{ background: '#4CBB5F', color: '#10200F' }}
              onClick={handleSaveCapture}
            >
              Save it
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* ================= STAGE: ALREADY UPLOADED TODAY ================= */}
      {stage === 'already_uploaded' && (
        <motion.div
          key="stage-already"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={X_SOFT_SPRING}
        >
          {/* Tracker Selection Chips so user can switch to a pending tracker */}
          {trackers.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar mt-1 mb-3.5">
              {trackers.map((t) => {
                const isSel = t._id === selectedTracker?._id;
                const done = isTrackerDoneToday(t);
                return (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => handleSelectTracker(t)}
                    className="chip"
                    style={{
                      background: isSel ? '#F3F0DD' : '#262721',
                      color: isSel ? '#1B1C18' : '#F3F0DD',
                    }}
                  >
                    {t.name}
                    {done ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          )}

          {/* Already Uploaded Preview Card */}
          <div className="mt-1.5 h-[330px] rounded-[36px] overflow-hidden relative bg-[#262721] flex items-center justify-center">
            {alreadyUploadedPhoto?.imageUrl ? (
              <ProoflyImage
                src={getImageUrl(alreadyUploadedPhoto.imageUrl)}
                alt="Today's uploaded photo"
                showBuddyPlaceholder
                fallbackVariant={buddyVariant}
                loadingLabel="Loading today's proof..."
                loading="eager"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 p-6">
                <ProoflyBuddy variant={buddyVariant} size={110} withArms anim="bob" />
              </div>
            )}

            <div className="absolute right-3 top-3 z-10 px-3 py-1.5 rounded-full bg-[#4CBB5F] text-[#10200F] text-[12.5px] font-extrabold">
              Already uploaded today ✓
            </div>

            {alreadyUploadedPhoto?.captureTimeStr && (
              <div
                className="absolute left-3 bottom-3 z-10 px-3.5 py-1.5 rounded-full text-[13px] font-semibold"
                style={{ background: 'rgba(27,28,24,.78)', color: '#F3F0DD' }}
              >
                Uploaded at {alreadyUploadedPhoto.captureTimeStr}
              </div>
            )}
          </div>

          <div className="text-center mt-5">
            <div className="d text-[28px] leading-tight text-[#F3F0DD]">
              Already uploaded for today!
            </div>
            <p className="text-[#CFCBB4] text-[15px] leading-[1.5] mt-2">
              You’ve already documented today’s progress for{' '}
              <b className="text-[#F3F0DD]">{selectedTracker?.name || 'this tracker'}</b>. Come back tomorrow for your next snap!
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            {selectedTracker && (
              <button
                type="button"
                className="btn"
                style={{ background: '#4CBB5F', color: '#10200F' }}
                onClick={() => navigate(`/tracker/${selectedTracker._id}/share`)}
              >
                Share your streak
              </button>
            )}
            <button
              type="button"
              className="btn2"
              style={{ color: '#F3F0DD', background: '#262721' }}
              onClick={() =>
                navigate(selectedTracker ? `/tracker/${selectedTracker._id}` : '/')
              }
            >
              View tracker
            </button>
          </div>
        </motion.div>
      )}

      {/* ================= STAGE: SAVING ================= */}
      {stage === 'saving' && (
        <motion.div key="stage-saving" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ProoflyLoadingScreen
            dark
            bubble="Looking good!"
            message="Saving your proof..."
          />
        </motion.div>
      )}

      {/* ================= STAGE: DONE ================= */}
      {stage === 'done' && (
        <motion.div
          key="stage-done"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={X_SOFT_SPRING}
          className="relative"
        >
          {/* Confetti overlay */}
          <div className="cf" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, idx) => {
              const colors = ['#E23DA3', '#E8C13A', '#3B7BE8', '#8B4CE0', '#4CBB5F', '#F3F0DD'];
              const x = -140 + (idx % 6) * 55;
              const y = -100 - (idx % 3) * 38;
              const r = -180 + idx * 45;
              return (
                <i
                  key={idx}
                  style={
                    {
                      '--x': `${x}px`,
                      '--y': `${y}px`,
                      '--r': `${r}deg`,
                      background: colors[idx % colors.length],
                      animationDelay: `${(idx % 5) * 0.04}s`,
                      left: `${38 + (idx % 5) * 4}%`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>

          <div className="relative mt-[52px] h-[230px]">
            <SpeechBubble
              tail="left"
              style={{ position: 'absolute', right: 18, top: 0, transform: 'rotate(-3deg)', zIndex: 2 }}
            >
              Good job!
            </SpeechBubble>
            <div style={{ position: 'absolute', left: '50%', marginLeft: -75, bottom: 6 }}>
              <ProoflyBuddy variant={buddyVariant} size={150} withArms anim="wig" />
            </div>
          </div>

          <div className="text-center">
            <div className="d text-[40px] leading-none text-[#F3F0DD]">Streak +1</div>
            <p className="text-[#CFCBB4] text-[16px] leading-[1.5] mt-2.5">
              Another day, documented.
              <br />
              You’re on a {newStreak}-day streak.
            </p>
          </div>

          <div className="mt-7">
            <button
              type="button"
              className="btn"
              style={{ background: '#4CBB5F', color: '#10200F' }}
              onClick={() =>
                navigate(selectedTracker ? `/tracker/${selectedTracker._id}/share` : '/')
              }
            >
              Share your streak
            </button>
          </div>

          <div className="flex gap-2.5 mt-3">
            <button
              type="button"
              className="btn2 flex-1"
              style={{ color: '#F3F0DD', background: '#262721' }}
              onClick={handleRetake}
            >
              Snap another
            </button>
            <button
              type="button"
              className="btn2 flex-1"
              style={{ color: '#F3F0DD', background: '#262721' }}
              onClick={() =>
                navigate(selectedTracker ? `/tracker/${selectedTracker._id}` : '/')
              }
            >
              View tracker
            </button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

      <XToastPill message={toastMsg} bottom={32} />
    </div>
  );
};
