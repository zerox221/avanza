/**
 * Proofly Pro - Aesthetic Instagram Story VIP Membership Share Cards
 * Replicates the exact idol lanyard VIP access card format from the reference:
 * 1. Crimson Red (High-energy vocal/lead idol pass)
 * 2. Cyber Cobalt (Electric blue dancer/electronic pass)
 * 3. Emerald Green (All-access main dancer pass)
 * 4. Solar Yellow/Gold (VIP gold sub-unit pass)
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import { api, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Tracker, Photo } from '../types';
import {
  ArrowLeft,
  Share2,
  Copy,
  Download,
  Star,
  Sparkles,
  User,
  Image as ImageIcon,
} from 'lucide-react';
import {
  ScarletPassCard,
  HapeCollectibleCard,
  CyberpunkHoloCard,
  EditorialAuraCard,
} from '../components/share/MembershipCards';

export type BadgeTheme = 'red' | 'blue' | 'green' | 'yellow';

interface ThemeTab {
  id: BadgeTheme;
  label: string;
  badge: string;
  color: string;
}

const THEME_TABS: ThemeTab[] = [
  { id: 'red', label: 'Scarlet Acid', badge: 'Streetwear', color: '#EF4444' },
  { id: 'blue', label: '3D Hape', badge: 'NFT Vault', color: '#1A62FF' },
  { id: 'green', label: 'Cyber Holo', badge: 'Neo-Tokyo', color: '#00F0FF' },
  { id: 'yellow', label: 'Vogue Luxe', badge: 'Art Journal', color: '#D4AF37' },
];

export const ShareStreakPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState<BadgeTheme>('red');
  const [photoSource, setPhotoSource] = useState<'avatar' | 'poster'>('avatar');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        setLoading(true);
        const [trackerRes, photosRes] = await Promise.all([
          api.getTrackerById(id),
          api.getTrackerPhotos(id),
        ]);
        if (trackerRes.success && trackerRes.data) setTracker(trackerRes.data);
        if (photosRes.success && photosRes.data) setPhotos(photosRes.data);
      } catch (err) {
        console.error('Failed to load share data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const streak = Math.max(tracker?.currentStreak || 0, photos.length > 0 ? photos.length : 1);
  const longest = Math.max(tracker?.longestStreak || streak, streak);
  const totalPhotos = photos.length || (tracker?.totalPhotos ?? streak);
  const consistency = tracker?.completionRate || 100;

  // User profile avatar or tracker poster image
  const userAvatar = user?.avatar;
  const trackerPoster = tracker?.coverImage || (photos.length > 0 && photos[photos.length - 1]?.imageUrl
    ? getImageUrl(photos[photos.length - 1].imageUrl)
    : getCinematicPlaceholderUrl(0, 800, 800));

  const displayImage = photoSource === 'avatar' && userAvatar ? userAvatar : trackerPoster;

  const trackerName = tracker?.name || 'Daily Routine';
  const category = tracker?.category || 'Wellness';
  const currentYear = new Date().getFullYear();
  const userName = user?.name || 'MEMBER';

  const handleCopyCaption = () => {
    const caption = `🔥 ${streak}-day streak on my "${trackerName}" routine! Documenting daily visual proof on @proofly.app #Proofly #Streak #Consistency`;
    navigator.clipboard.writeText(caption);
    showToast('Caption copied for Instagram!');
  };

  const handleNativeShare = async () => {
    const caption = `🔥 ${streak}-day streak on my "${trackerName}" routine on Proofly!`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Proofly — ${trackerName}`,
          text: caption,
          url: window.location.href,
        });
      } catch (e) {
        handleCopyCaption();
      }
    } else {
      handleCopyCaption();
    }
  };

  const handleDownloadPNG = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `proofly-card-${selectedTheme}-${trackerName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Card saved! Ready for Insta 📸');
    } catch (err) {
      console.error('Failed to export card:', err);
      showToast('Export failed, try again');
    } finally {
      setIsExporting(false);
    }
  };

  const cardProps = {
    cardRef,
    trackerName,
    category,
    streak,
    longest,
    totalPhotos,
    consistency,
    posterImage: displayImage,
    userName,
    year: currentYear,
  };

  return (
    <div className="app-container min-h-screen flex flex-col pb-12 bg-[#000000] text-[#E8EAEB]">
      {/* 1. Header */}
      <header className="sticky top-0 z-30 h-14 bg-black/85 backdrop-blur-xl border-b border-[#23272C] px-4 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#E8EAEB] hover:bg-[#16191D] transition-colors shrink-0 -ml-1"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="flex flex-col items-center">
          <span className="font-bold text-sm text-white">Aesthetic Story Cards</span>
          <span className="text-[10px] text-[#7E858C] font-mono">4 Themes · 9:16 Insta Story</span>
        </div>

        <button
          onClick={handleDownloadPNG}
          disabled={isExporting}
          aria-label="Download PNG"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#2DD4A7] hover:text-white hover:bg-[#16191D] transition-colors"
        >
          <Download size={18} />
        </button>
      </header>

      {/* 2. Main Body */}
      <main className="p-4 flex flex-col items-center gap-5 flex-1">
        {/* 4 Theme Selector Pills */}
        <div className="w-full grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-[#16191D] border border-[#23272C]">
          {THEME_TABS.map((tab) => {
            const isSel = selectedTheme === tab.id;
            return (
              <motion.button
                key={tab.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => setSelectedTheme(tab.id)}
                className={`relative py-2 px-1 rounded-xl text-[11px] font-bold transition-colors flex flex-col items-center gap-1 z-10 ${
                  isSel
                    ? 'text-black'
                    : 'text-[#7E858C] hover:text-white'
                }`}
              >
                {isSel && (
                  <motion.span
                    layoutId="shareThemePill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-md -z-10"
                  />
                )}
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: tab.color }}
                />
                <span className="truncate max-w-[70px]">{tab.label.split(' ')[0]}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Photo Switcher: User Profile Photo vs Tracker Poster */}
        <div className="w-full max-w-[340px] flex items-center justify-between p-1.5 rounded-2xl bg-[#16191D] border border-[#23272C] text-xs">
          <span className="text-[11px] font-semibold text-[#7E858C] pl-2">Pass Photo:</span>
          <div className="flex items-center gap-1">
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                if (!userAvatar) {
                  navigate('/profile');
                } else {
                  setPhotoSource('avatar');
                }
              }}
              className={`relative px-3 py-1.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 z-10 ${
                photoSource === 'avatar' && userAvatar
                  ? 'text-black'
                  : 'text-[#7E858C] hover:text-white'
              }`}
            >
              {photoSource === 'avatar' && userAvatar && (
                <motion.span
                  layoutId="photoSourcePill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-sm -z-10"
                />
              )}
              <User size={13} />
              {userAvatar ? 'My Profile' : '+ Add Profile'}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => setPhotoSource('poster')}
              className={`relative px-3 py-1.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 z-10 ${
                photoSource === 'poster' || !userAvatar
                  ? 'text-black'
                  : 'text-[#7E858C] hover:text-white'
              }`}
            >
              {(photoSource === 'poster' || !userAvatar) && (
                <motion.span
                  layoutId="photoSourcePill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-sm -z-10"
                />
              )}
              <ImageIcon size={13} />
              Tracker Poster
            </motion.button>
          </div>
        </div>

        {/* Card Display Container */}
        <div className="relative flex flex-col items-center">
          {/* ==============================================================
              THE SELECTED SHARE CARD CANVAS (4 Unique Concise Energies)
             ============================================================== */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedTheme}-${photoSource}`}
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              whileHover={{ y: -3 }}
              className="relative z-10 drop-shadow-2xl"
            >
              {selectedTheme === 'red' && <ScarletPassCard {...cardProps} />}
              {selectedTheme === 'blue' && <HapeCollectibleCard {...cardProps} />}
              {selectedTheme === 'green' && <CyberpunkHoloCard {...cardProps} />}
              {selectedTheme === 'yellow' && <EditorialAuraCard {...cardProps} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 3. Action Buttons */}
        <div className="flex flex-col w-full max-w-[340px] gap-2.5 pt-2">
          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleDownloadPNG}
            disabled={isExporting}
            className="h-12 rounded-full bg-white text-black text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-xl disabled:opacity-50"
          >
            <Download size={16} />
            {isExporting ? 'Generating Card...' : 'Save Card for Instagram'}
          </motion.button>

          <div className="grid grid-cols-2 gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleNativeShare}
              className="h-11 rounded-full border border-[#23272C] bg-[#16191D] text-xs font-semibold text-white hover:bg-[#23272C] transition-colors flex items-center justify-center gap-1.5"
            >
              <Share2 size={14} /> Share card
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCopyCaption}
              className="h-11 rounded-full border border-[#23272C] bg-[#16191D] text-xs font-semibold text-white hover:bg-[#23272C] transition-colors flex items-center justify-center gap-1.5"
            >
              <Copy size={14} /> Copy caption
            </motion.button>
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed bottom-[80px] left-0 right-0 z-50 max-w-[480px] mx-auto px-4 pointer-events-none"
          >
            <div className="px-4 py-2.5 rounded-full bg-white text-black text-sm font-bold shadow-2xl text-center mx-auto w-fit pointer-events-auto">
              {toastMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
