/**
 * Proofly Pro - Aesthetic Instagram Story Streak Share Cards
 * Features 4 high-end, 3D collectible/poster cards inspired by top Dribbble/Insta UI/UX aesthetics:
 * 1. "cyber-blue" (3D Floating Collectible / HAPE style card with vibrant electric blue backdrop & floating motifs)
 * 2. "glass-dark" (Sleek frosted glass dark UI with neon amber/mint streak badges & mesh gradient)
 * 3. "editorial" (Minimalist typographic poster with high-contrast serif/sans elements & fine gridlines)
 * 4. "aurora-mint" (Proofly signature neon mint & emerald holographic gradient card with dot matrix)
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toPng } from 'html-to-image';
import { api, getImageUrl } from '../services/api';
import { getCinematicPlaceholderUrl } from '../lib/prooflySeeds';
import { Tracker, Photo } from '../types';
import {
  ArrowLeft,
  Share2,
  Copy,
  Download,
  Flame,
  Check,
  Sparkles,
  Trophy,
  Zap,
  Calendar,
  Layers,
} from 'lucide-react';

export type TemplateId = 'cyber-blue' | 'glass-dark' | 'editorial' | 'aurora-mint';

interface TemplateOption {
  id: TemplateId;
  name: string;
  badge: string;
  accent: string;
}

const TEMPLATES: TemplateOption[] = [
  { id: 'cyber-blue', name: '3D Collectible', badge: 'Instagram Story', accent: '#3B82F6' },
  { id: 'glass-dark', name: 'Cyberpunk Glow', badge: 'Dark Mode', accent: '#FFB020' },
  { id: 'editorial', name: 'Editorial Studio', badge: 'Minimalist', accent: '#FFFFFF' },
  { id: 'aurora-mint', name: 'Aurora Proof', badge: 'Signature Mint', accent: '#2DD4A7' },
];

export const ShareStreakPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('cyber-blue');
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

  // Always use the user's chosen tracker poster/thumbnail image
  const heroImage = tracker?.coverImage || (photos.length > 0 && photos[photos.length - 1]?.imageUrl
    ? getImageUrl(photos[photos.length - 1].imageUrl)
    : getCinematicPlaceholderUrl(0, 800, 800));

  const trackerName = tracker?.name || 'Daily Routine';
  const category = tracker?.category || 'Wellness';
  const currentYear = new Date().getFullYear();

  const handleCopyCaption = () => {
    const caption = `🔥 ${streak}-day streak on my "${trackerName}" journey! Documenting every small step with proof on @proofly.app #Proofly #DailyStreak #Consistency #Discipline`;
    navigator.clipboard.writeText(caption);
    showToast('Caption copied for Instagram!');
  };

  const handleNativeShare = async () => {
    const caption = `🔥 ${streak}-day streak on my "${trackerName}" journey on Proofly!`;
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
      link.download = `proofly-${selectedTemplate}-${trackerName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Aesthetic card saved! Ready for Insta 📸');
    } catch (err) {
      console.error('Failed to export card:', err);
      showToast('Export failed, try again');
    } finally {
      setIsExporting(false);
    }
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
          <span className="font-bold text-sm text-white">Share on Instagram</span>
          <span className="text-[10px] text-[#7E858C] font-mono">9:16 Story Template</span>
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
      <main className="p-4 flex flex-col items-center gap-6 flex-1">
        {/* Template Selector Tabs */}
        <div className="w-full flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TEMPLATES.map((tmpl) => {
            const isSel = selectedTemplate === tmpl.id;
            return (
              <button
                key={tmpl.id}
                onClick={() => setSelectedTemplate(tmpl.id)}
                className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                  isSel
                    ? 'bg-white text-black border-white shadow-md scale-[1.02]'
                    : 'bg-[#16191D] text-[#7E858C] border-[#23272C] hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: tmpl.accent }}
                />
                {tmpl.name}
              </button>
            );
          })}
        </div>

        {/* ==============================================================
            THE SHARE CARD CANVAS (320px x 568px ratio - perfect 9:16 Insta Story)
           ============================================================== */}
        <div className="relative flex items-center justify-center p-1 drop-shadow-2xl">
          {/* ------------------- TEMPLATE 1: CYBER-BLUE (Reference HAPE Style) ------------------- */}
          {selectedTemplate === 'cyber-blue' && (
            <div
              ref={cardRef}
              className="relative w-[340px] h-[600px] rounded-[36px] p-6 flex flex-col justify-between overflow-hidden select-none bg-gradient-to-b from-[#2563EB] via-[#1D4ED8] to-[#1E40AF] text-white shadow-2xl"
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {/* Floating ambient background elements (Bananas / geometric glow) */}
              <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
                <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/30 blur-3xl" />
                <div className="absolute top-1/4 -left-12 w-44 h-44 rounded-full bg-[#60A5FA]/40 blur-2xl" />
                <div className="absolute bottom-12 right-4 w-36 h-36 rounded-full bg-[#93C5FD]/30 blur-2xl" />
                {/* SVG floating shapes */}
                <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <path d="M40 80 Q70 60 110 80 Q100 110 40 80 Z" fill="white" opacity="0.12" />
                  <path d="M240 120 Q280 80 320 120 Q300 160 240 120 Z" fill="white" opacity="0.12" />
                  <path d="M50 380 Q90 340 130 380 Q110 420 50 380 Z" fill="white" opacity="0.12" />
                  <path d="M220 460 Q260 430 300 460 Q280 500 220 460 Z" fill="white" opacity="0.12" />
                </svg>
              </div>

              {/* Top Navigation Row */}
              <div className="flex items-center justify-between z-10 text-[11px] font-bold tracking-widest uppercase opacity-85">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]" />
                  PROOFLY
                </span>
                <span className="bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-full font-mono text-[10px]">
                  {currentYear}
                </span>
              </div>

              {/* The Central Floating 3D Collectible Card (Exact shape as reference) */}
              <div className="my-auto z-10 w-full rounded-[28px] bg-[#0E1013]/95 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl p-4 flex flex-col gap-3.5">
                {/* Top Badge: "Uncommon" style Pill */}
                <div className="w-full flex justify-center -mt-7">
                  <div className="px-5 py-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] text-white font-black text-[11px] tracking-wider uppercase shadow-lg border border-white/20">
                    {streak >= 30 ? 'Legendary' : streak >= 7 ? 'Master Streak' : 'Uncommon'}
                  </div>
                </div>

                {/* Hero Collectible Image Box */}
                <div className="relative w-full h-[180px] rounded-2xl overflow-hidden bg-black border border-white/10 shadow-inner group">
                  <img
                    src={heroImage}
                    alt="Streak Hero"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                  {/* Price/Streak overlay pill (Like "0.5 ETH") */}
                  <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
                    <div className="px-4 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/15 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xl">
                      <Flame size={14} className="text-[#FFB020] fill-[#FFB020]" />
                      <span>{streak} DAYS STREAK</span>
                    </div>
                  </div>
                </div>

                {/* Card Title & Subtitle */}
                <div className="flex flex-col gap-0.5 px-1">
                  <h3 className="font-extrabold text-[17px] text-white tracking-tight truncate">
                    {trackerName}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF]">
                    <span className="w-3.5 h-3.5 rounded-full bg-blue-500/20 text-[#60A5FA] flex items-center justify-center text-[9px] font-bold">
                      ✓
                    </span>
                    <span className="font-medium tracking-wide uppercase text-[10px] text-[#93C5FD]">
                      {category} · PROOFLY PRIME
                    </span>
                  </div>
                </div>

                {/* 2-Column Stats Pill Box (Like "Avg earnings / Distribution") */}
                <div className="p-3 rounded-2xl bg-[#16191D] border border-white/5 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-medium text-[#7E858C] uppercase tracking-wider">
                      CONSISTENCY
                    </span>
                    <span className="font-bold text-sm text-white font-mono mt-0.5">
                      {consistency}%
                    </span>
                  </div>

                  <div className="w-[1px] h-7 bg-white/10" />

                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-medium text-[#7E858C] uppercase tracking-wider">
                      TOTAL PROOFS
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5 font-mono font-bold text-sm">
                      <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                      <span>{totalPhotos}</span>
                      <span className="text-[11px] text-[#7E858C]">/ {longest} max</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Footer Watermark & Action Pill */}
              <div className="flex items-center justify-between z-10 pt-2 px-1">
                <span className="text-[11px] font-medium text-white/80">
                  Daily visual accountability
                </span>
                <span className="text-[10px] font-bold tracking-widest uppercase bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                  proofly.
                </span>
              </div>
            </div>
          )}

          {/* ------------------- TEMPLATE 2: GLASS-DARK (Cyberpunk Glow) ------------------- */}
          {selectedTemplate === 'glass-dark' && (
            <div
              ref={cardRef}
              className="relative w-[340px] h-[600px] rounded-[36px] p-6 flex flex-col justify-between overflow-hidden select-none bg-[#090A0D] border border-[#23272C] text-white shadow-2xl"
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {/* Neon Glow spots */}
              <div className="absolute -top-16 -left-16 w-56 h-56 rounded-full bg-[#FFB020]/20 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-[#2DD4A7]/20 blur-3xl pointer-events-none" />

              {/* Top Header */}
              <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <span className="font-black text-base tracking-tight text-white">
                    proofly<span className="text-[#2DD4A7]">.</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-[#FFB020] border border-[#FFB020]/30 font-bold">
                    VERIFIED
                  </span>
                </div>
                <span className="text-xs font-mono text-[#7E858C]">STREAK #{streak}</span>
              </div>

              {/* Large Center Artwork Box */}
              <div className="relative w-full h-[260px] rounded-3xl overflow-hidden border border-white/15 bg-[#121418] shadow-2xl my-auto z-10 flex flex-col justify-end p-4 group">
                <img
                  src={heroImage}
                  alt="Proof"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

                {/* Overlaid Streak Metrics on Image */}
                <div className="relative z-10 flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2DD4A7] flex items-center gap-1">
                    <Sparkles size={12} /> {category} Journey
                  </span>
                  <h2 className="font-extrabold text-2xl text-white tracking-tight leading-tight drop-shadow-md">
                    {trackerName}
                  </h2>
                </div>
              </div>

              {/* Bottom Stat Bento */}
              <div className="z-10 flex flex-col gap-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 rounded-2xl bg-[#121418] border border-[#23272C] flex flex-col items-center text-center">
                    <span className="text-[9px] font-bold text-[#7E858C] uppercase tracking-wider">
                      STREAK
                    </span>
                    <span className="font-black text-2xl text-[#FFB020] font-mono mt-0.5">
                      {streak}d
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#121418] border border-[#23272C] flex flex-col items-center text-center">
                    <span className="text-[9px] font-bold text-[#7E858C] uppercase tracking-wider">
                      PROOFS
                    </span>
                    <span className="font-black text-2xl text-white font-mono mt-0.5">
                      {totalPhotos}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#121418] border border-[#23272C] flex flex-col items-center text-center">
                    <span className="text-[9px] font-bold text-[#7E858C] uppercase tracking-wider">
                      LONGEST
                    </span>
                    <span className="font-black text-2xl text-[#2DD4A7] font-mono mt-0.5">
                      {longest}d
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#7E858C] px-1 font-mono">
                  <span>proofly.app</span>
                  <span>Proof of every small step.</span>
                </div>
              </div>
            </div>
          )}

          {/* ------------------- TEMPLATE 3: EDITORIAL (Minimalist High-Contrast) ------------------- */}
          {selectedTemplate === 'editorial' && (
            <div
              ref={cardRef}
              className="relative w-[340px] h-[600px] rounded-[36px] p-6 flex flex-col justify-between overflow-hidden select-none bg-[#FAFAF9] text-[#1C1917] border border-[#E7E5E4] shadow-2xl"
              style={{
                fontFamily: 'serif',
              }}
            >
              {/* Top Editorial Row */}
              <div className="flex items-start justify-between border-b border-[#E7E5E4] pb-3 z-10" style={{ fontFamily: 'Inter, sans-serif' }}>
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#78716C]">
                    ARCHIVE / {currentYear}
                  </span>
                  <span className="font-black text-sm tracking-tight text-[#1C1917]">
                    PROOFLY JOURNAL
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#78716C] border border-[#D6D3D1] px-2 py-0.5 rounded-full">
                  VOL. {streak}
                </span>
              </div>

              {/* Large Centered Headline with Numeral */}
              <div className="flex flex-col items-center text-center my-auto z-10 gap-3">
                <span className="font-mono text-[11px] tracking-[0.25em] text-[#A8A29E] uppercase">
                  DAILY PROGRESS REPORT
                </span>
                <span className="font-serif text-[84px] leading-none tracking-tighter text-[#1C1917] font-bold">
                  {streak}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#78716C] -mt-2">
                  CONSECUTIVE DAYS
                </span>

                {/* Framed Polaroid Square */}
                <div className="w-[190px] h-[190px] p-2 bg-white rounded-xl shadow-lg border border-[#E7E5E4] rotate-[-2deg] my-2">
                  <div className="w-full h-full rounded-lg overflow-hidden bg-stone-100">
                    <img
                      src={heroImage}
                      alt="Proof"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <h3 className="font-serif italic text-xl text-[#1C1917] max-w-[260px] truncate" style={{ fontFamily: 'Georgia, serif' }}>
                  "{trackerName}"
                </h3>
              </div>

              {/* Bottom Editorial Grid */}
              <div className="border-t border-[#E7E5E4] pt-3 flex items-center justify-between text-[11px] font-mono text-[#78716C]" style={{ fontFamily: 'Inter, sans-serif' }}>
                <span>{category} Routine</span>
                <span className="font-bold text-[#1C1917]">proofly.app</span>
              </div>
            </div>
          )}

          {/* ------------------- TEMPLATE 4: AURORA-MINT (Signature Holographic) ------------------- */}
          {selectedTemplate === 'aurora-mint' && (
            <div
              ref={cardRef}
              className="relative w-[340px] h-[600px] rounded-[36px] p-6 flex flex-col justify-between overflow-hidden select-none bg-gradient-to-br from-[#0B4F3F] via-[#0E2922] to-[#051410] text-white border border-[#2DD4A7]/30 shadow-2xl"
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {/* Aurora Swirls */}
              <div className="absolute top-0 inset-x-0 h-48 bg-gradient-to-b from-[#2DD4A7]/25 to-transparent blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full bg-[#10B981]/20 blur-3xl pointer-events-none" />

              {/* Top Header */}
              <div className="flex items-center justify-between z-10">
                <span className="font-black text-xl tracking-tight text-white">
                  proofly<span className="text-[#2DD4A7]">.</span>
                </span>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2DD4A7]/15 border border-[#2DD4A7]/30 text-[#2DD4A7] font-mono text-xs font-bold">
                  <Flame size={13} className="fill-[#2DD4A7]" />
                  <span>{streak} DAYS</span>
                </div>
              </div>

              {/* Center Holographic Portal */}
              <div className="my-auto z-10 flex flex-col items-center gap-4">
                <div className="relative w-[210px] h-[210px] rounded-full p-2 bg-gradient-to-tr from-[#2DD4A7] via-emerald-400 to-[#FFB020] shadow-[0_0_50px_rgba(45,212,167,0.35)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-black border-2 border-black">
                    <img
                      src={heroImage}
                      alt="Hero"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Floating Streak Pill */}
                  <div className="absolute -bottom-2 inset-x-0 flex justify-center">
                    <span className="px-4 py-1 rounded-full bg-[#2DD4A7] text-[#00110C] font-black text-xs tracking-wider uppercase shadow-xl">
                      {streak}d streak
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center mt-2">
                  <h2 className="font-extrabold text-2xl text-white tracking-tight">
                    {trackerName}
                  </h2>
                  <span className="text-xs text-[#2DD4A7]/90 font-mono tracking-wide mt-0.5">
                    {category} · {totalPhotos} verified proofs recorded
                  </span>
                </div>

                {/* 12-dot progress chain */}
                <div className="flex items-center gap-1.5 mt-1">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        i < Math.min(10, streak)
                          ? 'bg-[#2DD4A7] shadow-[0_0_8px_#2DD4A7]'
                          : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom Footer */}
              <div className="z-10 flex items-center justify-between pt-3 border-t border-white/10 text-xs font-mono text-[#9CA3AF]">
                <span>Verified Accountability</span>
                <span className="text-[#2DD4A7] font-semibold">One photo a day.</span>
              </div>
            </div>
          )}
        </div>

        {/* 3. Action Buttons */}
        <div className="flex flex-col w-full max-w-[340px] gap-2.5 pt-1">
          <button
            onClick={handleDownloadPNG}
            disabled={isExporting}
            className="h-12 rounded-full bg-[#2DD4A7] text-[#00110C] text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-[#2DD4A7]/20 disabled:opacity-50"
          >
            <Download size={16} />
            {isExporting ? 'Generating PNG...' : 'Save Story for Instagram'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleNativeShare}
              className="h-11 rounded-full border border-[#23272C] bg-[#16191D] text-xs font-semibold text-white hover:bg-[#23272C] transition-colors flex items-center justify-center gap-1.5"
            >
              <Share2 size={14} /> Share link
            </button>
            <button
              onClick={handleCopyCaption}
              className="h-11 rounded-full border border-[#23272C] bg-[#16191D] text-xs font-semibold text-white hover:bg-[#23272C] transition-colors flex items-center justify-center gap-1.5"
            >
              <Copy size={14} /> Copy caption
            </button>
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-[80px] left-0 right-0 z-50 max-w-[480px] mx-auto px-4 pointer-events-none">
          <div className="px-4 py-2.5 rounded-full bg-white text-black text-sm font-bold shadow-2xl text-center mx-auto w-fit pointer-events-auto">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
};
