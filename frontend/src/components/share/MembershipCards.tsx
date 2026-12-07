/**
 * Proofly Pro - 4 Aesthetic & Concise Share Cards (Zaz / High-Design Edition)
 *
 * 1. "ScarletPassCard" (Bold Crimson Streetwear - Ultra-clean brutalist pass, no clunky headers, modern typography)
 * 2. "HapeCollectibleCard" (3D Electric Blue Vault - Inspired by Hape #67: floating 3D elements, dark rounded card, rarity badge, stats pills)
 * 3. "CyberpunkHoloCard" (Neo-Tokyo Obsidian Hologram - Iridescent rainbow foil gradient, cyber scanlines, HUD telemetry)
 * 4. "EditorialAuraCard" (Vogue Luxe Journal - Warm ivory art cover, fine art polaroid, gold embossed wax seal, minimal serif)
 */

import React from 'react';
import { Flame, Star, Sparkles, Check, Zap, Award } from 'lucide-react';
import { ProoflyImage } from '../common/ProoflyLoading';

export interface CardProps {
  cardRef: React.RefObject<HTMLDivElement | null>;
  trackerName: string;
  category: string;
  streak: number;
  longest: number;
  totalPhotos: number;
  consistency: number;
  posterImage: string;
  userName: string;
  year: number;
}

// -------------------------------------------------------------
// CARD 1: SCARLET STREETWEAR PASS (Bold, Punchy, Ultra-Concise)
// -------------------------------------------------------------
export const ScarletPassCard: React.FC<CardProps> = ({
  cardRef,
  trackerName,
  category,
  streak,
  longest,
  totalPhotos,
  consistency,
  posterImage,
  userName,
  year,
}) => {
  return (
    <div
      ref={cardRef}
      className="relative w-[340px] h-[580px] rounded-[32px] p-6 flex flex-col justify-between overflow-hidden select-none bg-[#0D0F12] text-white shadow-[0_25px_60px_-15px_rgba(239,68,68,0.45)] border border-[#262B34]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Top Ambient Glow */}
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#EF4444]/25 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-[#EF4444]/15 blur-3xl pointer-events-none" />

      {/* Top Clean Minimal Header Bar (No clunky membership banner) */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EF4444] text-white flex items-center justify-center font-black text-xs shadow-md">
            ★
          </div>
          <span className="font-black text-xs tracking-wider uppercase text-white">
            PROOFLY PASS
          </span>
        </div>

        <div className="px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold text-red-200">
          EDITION '26
        </div>
      </div>

      {/* Center Hero Artwork / Photo */}
      <div className="relative z-10 my-auto w-full flex flex-col items-center">
        <div className="relative w-full h-[270px] rounded-2xl overflow-hidden bg-black/80 shadow-2xl border border-white/10 group">
          <ProoflyImage
            src={posterImage}
            alt="Proof Capture"
            showBuddyPlaceholder
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

          {/* Floating High-Energy Streak Pill */}
          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between">
            <span className="px-3.5 py-1.5 rounded-full bg-[#EF4444] text-white text-xs font-black tracking-wider uppercase shadow-xl flex items-center gap-1.5 border border-white/20">
              <Flame size={14} className="fill-white" />
              {streak} DAYS UNSTOPPABLE
            </span>

            <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold text-white/90 border border-white/15">
              {consistency}% RATE
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Punchy Info & Stats */}
      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#EF4444]">
            {category} · {userName}
          </span>
          <h2 className="font-black text-[26px] tracking-tight uppercase leading-tight text-white truncate">
            {trackerName}
          </h2>
        </div>

        {/* Concise Meta Pills */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[10px] font-mono text-[#94A3B8]">
          <div className="flex items-center gap-1.5">
            <Check size={12} className="text-[#EF4444]" strokeWidth={3} />
            <span>{totalPhotos} PROOFS LOGGED</span>
          </div>
          <span className="tracking-widest opacity-70">|||| ||| ||||</span>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 2: 3D HAPE COLLECTIBLE (Vibrant Blue Vault / NFT Style)
// Exact match to user's uploaded HAPE #67 collectible card!
// -------------------------------------------------------------
export const HapeCollectibleCard: React.FC<CardProps> = ({
  cardRef,
  trackerName,
  category,
  streak,
  longest,
  totalPhotos,
  consistency,
  posterImage,
  userName,
  year,
}) => {
  return (
    <div
      ref={cardRef}
      className="relative w-[340px] h-[580px] rounded-[36px] p-5 flex flex-col justify-between overflow-hidden select-none bg-[#1A62FF] text-white shadow-[0_25px_60px_-15px_rgba(26,98,255,0.65)]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Floating 3D Elements in Background (Bananas / Soft orbs matching reference) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-white/20 blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-[#0038CC]/40 blur-2xl" />

        {/* 3D floating emojis */}
        <span className="absolute top-5 left-5 text-2xl opacity-40 -rotate-45 select-none">🍌</span>
        <span className="absolute top-14 right-7 text-3xl opacity-35 rotate-12 select-none">🍌</span>
        <span className="absolute bottom-16 left-4 text-3xl opacity-30 rotate-45 select-none">🍌</span>
        <span className="absolute bottom-32 right-4 text-2xl opacity-35 -rotate-12 select-none">🍌</span>
      </div>

      {/* Top Micro-Bar (UI UX · 2026 in reference) */}
      <div className="relative z-10 flex items-center justify-between text-xs font-bold text-white/90 px-1 pt-1">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black tracking-wider uppercase">
          PROOF UI
        </span>
        <span className="font-mono text-xs tracking-wider opacity-85">{year}</span>
      </div>

      {/* Center 3D Floating Dark Card */}
      <div className="relative z-10 my-auto w-full bg-[#12161A] rounded-[28px] p-4 flex flex-col border border-[#20272F] shadow-[0_25px_50px_rgba(0,0,0,0.55)]">
        {/* Top Rarity Badge Header (like "Uncommon" in reference) */}
        <div className="w-full flex items-center justify-center -mt-6 mb-2.5">
          <div className="px-5 py-1.5 rounded-full bg-[#2A66FF] text-white text-[11px] font-black tracking-wider uppercase shadow-lg border border-white/25">
            ★ UNCOMMON TIER ★
          </div>
        </div>

        {/* Main Artwork Frame */}
        <div className="relative w-full h-[215px] rounded-2xl overflow-hidden bg-black/70 shadow-inner border border-white/10">
          <ProoflyImage
            src={posterImage}
            alt="Collectible Artwork"
            showBuddyPlaceholder
            loading="eager"
            className="w-full h-full object-cover"
          />

          {/* Top-Right Sparkle Badge */}
          <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-xl bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-md">
            <Sparkles size={14} className="text-[#2DD4A7]" />
          </div>

          {/* Bottom Streak Pill (Replacing price pill 0.5 ETH) */}
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
            <div className="px-4 py-1.5 rounded-full bg-[#181D24]/90 backdrop-blur-md text-white text-xs font-black tracking-wider border border-white/20 shadow-lg flex items-center gap-1.5">
              <Flame size={14} className="fill-[#FF6B00] text-[#FF6B00]" />
              <span>{streak} DAYS STREAK</span>
            </div>
          </div>
        </div>

        {/* NFT Title & Subtitle */}
        <div className="mt-3.5 flex flex-col">
          <h3 className="font-black text-xl text-white tracking-tight leading-none truncate">
            {trackerName} #{streak}
          </h3>
          <div className="flex items-center gap-1.5 mt-1.5">
            <div className="w-4 h-4 rounded-full bg-white text-black font-black text-[9px] flex items-center justify-center">
              P
            </div>
            <span className="text-[11px] font-bold text-[#8C9BAE] uppercase tracking-wider truncate">
              PROOFLY PRIME · {userName}
            </span>
          </div>
        </div>

        {/* Bottom Inset Dark Stats Pill Box (Exact Match to Reference!) */}
        <div className="mt-3 p-3 rounded-2xl bg-[#0B0E11] border border-[#1A2027] grid grid-cols-2 gap-2">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-[#667689]">Avg consistency</span>
            <span className="text-sm font-black text-white mt-0.5">{consistency}%</span>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[10px] font-semibold text-[#667689]">Distribution %</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]" />
              <span className="text-xs font-black text-white">{streak}</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#A855F7] shadow-[0_0_8px_#A855F7]" />
              <span className="text-xs font-black text-white">{totalPhotos}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Share Tag */}
      <div className="relative z-10 flex items-center justify-between px-2 text-[10px] font-mono text-white/80">
        <span>VERIFIED PROOF</span>
        <span className="font-bold tracking-widest">PROOFLY.APP</span>
        <span>VAULT #{streak}</span>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 3: CYBERPUNK OBSIDIAN HOLOGRAM (Neo-Tokyo / Iridescent Foil)
// -------------------------------------------------------------
export const CyberpunkHoloCard: React.FC<CardProps> = ({
  cardRef,
  trackerName,
  category,
  streak,
  longest,
  totalPhotos,
  consistency,
  posterImage,
  userName,
  year,
}) => {
  return (
    <div
      ref={cardRef}
      className="relative w-[340px] h-[580px] rounded-[32px] p-[2px] flex flex-col justify-between overflow-hidden select-none bg-gradient-to-br from-[#00F0FF] via-[#BD00FF] to-[#00FF66] shadow-[0_25px_60px_-15px_rgba(0,240,255,0.45)]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      <div className="relative w-full h-full rounded-[30px] bg-[#0A0D14] p-5 flex flex-col justify-between overflow-hidden text-white">
        {/* Subtle Cyber Grid */}
        <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#00F0FF_1px,transparent_1px),linear-gradient(to_bottom,#00F0FF_1px,transparent_1px)] bg-[size:24px_24px]" />

        {/* Top Minimal HUD Header (No clunky banner) */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
            <span className="font-mono text-[11px] font-black tracking-widest text-[#00F0FF]">
              SYS.HUD // 2026
            </span>
          </div>
          <span className="font-mono text-[9px] text-[#A0AEC0] tracking-widest uppercase">
            プローフライ // PROTOCOL
          </span>
        </div>

        {/* Center Artwork Frame with Scanlines */}
        <div className="relative z-10 my-auto w-full flex flex-col items-center">
          <div className="relative w-full h-[245px] rounded-2xl overflow-hidden bg-black border border-[#00F0FF]/40 shadow-[0_0_25px_rgba(0,240,255,0.25)]">
            <ProoflyImage
              src={posterImage}
              alt="Cyber Proof"
              showBuddyPlaceholder
              loading="eager"
              className="w-full h-full object-cover"
            />
            {/* Scanlines */}
            <div className="absolute inset-0 pointer-events-none bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,240,255,0.06)_3px,rgba(0,240,255,0.06)_4px)]" />

            {/* Corner Crosshairs */}
            <div className="absolute top-2 left-2 text-[#00F0FF] text-[10px] font-mono leading-none">┌</div>
            <div className="absolute top-2 right-2 text-[#00F0FF] text-[10px] font-mono leading-none">┐</div>
            <div className="absolute bottom-2 left-2 text-[#00F0FF] text-[10px] font-mono leading-none">└</div>
            <div className="absolute bottom-2 right-2 text-[#00F0FF] text-[10px] font-mono leading-none">┘</div>

            {/* Neon Glitch Pill */}
            <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-[#00F0FF] text-[#00F0FF] text-[10px] font-mono font-bold flex items-center gap-1.5 shadow-lg">
              <Zap size={12} className="fill-[#00F0FF]" />
              <span>STREAK: {streak}_DAYS</span>
            </div>
          </div>
        </div>

        {/* Cyberpunk Title & Stats Readout */}
        <div className="relative z-10 flex flex-col gap-2">
          <div>
            <span className="font-mono text-[9px] text-[#FF0080] tracking-wider uppercase">
              // ACTIVE ROUTINE
            </span>
            <h2 className="font-black text-2xl text-white tracking-tight uppercase leading-none truncate">
              {trackerName}
            </h2>
          </div>

          {/* Minimal 3-Stat Readout */}
          <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-white/5 border border-white/10 font-mono text-[10px]">
            <div className="flex flex-col">
              <span className="text-[#718096] text-[8px] uppercase">RECORD</span>
              <span className="font-bold text-[#00F0FF]">{longest}D</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[#718096] text-[8px] uppercase">PROOFS</span>
              <span className="font-bold text-white">{totalPhotos}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[#718096] text-[8px] uppercase">RATE</span>
              <span className="font-bold text-[#FF0080]">{consistency}%</span>
            </div>
          </div>

          {/* Footer Barcode */}
          <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[9px] font-mono text-[#718096]">
            <span className="tracking-widest">||| |||| | |||||</span>
            <span className="text-[#00F0FF] font-bold">CYBER_PASS: 0X{streak}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 4: EDITORIAL AURA (Vogue Luxe / Minimal Art Journal)
// -------------------------------------------------------------
export const EditorialAuraCard: React.FC<CardProps> = ({
  cardRef,
  trackerName,
  category,
  streak,
  longest,
  totalPhotos,
  consistency,
  posterImage,
  userName,
  year,
}) => {
  return (
    <div
      ref={cardRef}
      className="relative w-[340px] h-[580px] rounded-[32px] p-6 flex flex-col justify-between overflow-hidden select-none bg-[#FAF7F2] text-[#1A1A1A] shadow-[0_25px_60px_-15px_rgba(180,140,80,0.35)] border border-[#E8E2D5]"
      style={{ fontFamily: 'Georgia, serif' }}
    >
      {/* Magazine Masthead (No clunky membership banner) */}
      <div className="flex flex-col items-center border-b border-[#D8D0C0] pb-3 text-center">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#8C8270] font-sans font-bold">
          PROOF OF DISCIPLINE · VOL. {year}
        </span>
        <h1 className="font-serif italic font-bold text-3xl tracking-tight text-[#1A1A1A] mt-0.5">
          Proofly Journal
        </h1>
        <span className="text-[9px] tracking-[0.2em] uppercase text-[#A09885] font-sans mt-0.5">
          ISSUE NO. 0{streak} — {category.toUpperCase()}
        </span>
      </div>

      {/* Polaroid / Fine Art Photo Frame */}
      <div className="my-auto mx-auto w-full max-w-[270px] bg-white p-3 pb-5 shadow-xl rounded-sm border border-[#E5DFD3] flex flex-col">
        <div className="w-full h-[220px] bg-[#EAE5DC] overflow-hidden">
          <ProoflyImage
            src={posterImage}
            alt="Fine Art Proof"
            showBuddyPlaceholder
            loading="eager"
            className="w-full h-full object-cover grayscale-[10%] contrast-105"
          />
        </div>
        {/* Handwritten Style Caption */}
        <div className="mt-2.5 flex items-center justify-between font-serif italic text-xs text-[#5A5243] px-1">
          <span>Day {streak} of consistency</span>
          <span className="font-sans text-[10px] uppercase tracking-wider text-[#A09885]">
            Verified
          </span>
        </div>
      </div>

      {/* Editorial Title & Gold Seal */}
      <div className="flex flex-col gap-2 pt-2 border-t border-[#D8D0C0]">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-[#8C8270]">
              SUBJECT
            </span>
            <h2 className="font-serif font-bold text-xl text-[#1A1A1A] leading-tight truncate max-w-[200px]">
              {trackerName}
            </h2>
          </div>

          {/* Gold Embossed Wax Seal Badge */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#D4AF37] via-[#F3E5AB] to-[#AA7C11] p-[2px] shadow-md flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-[#1A1A1A] text-[#F3E5AB] flex flex-col items-center justify-center text-center p-1 leading-none font-sans">
              <Award size={14} className="text-[#D4AF37]" />
              <span className="text-[7px] font-bold tracking-tighter mt-0.5">{streak}D</span>
            </div>
          </div>
        </div>

        {/* Refined Quote / Sign-off */}
        <div className="flex items-center justify-between text-[9px] font-sans text-[#7A705E] pt-1.5">
          <span className="italic font-serif">"Discipline creates freedom."</span>
          <span className="font-bold uppercase tracking-wider">{userName}</span>
        </div>
      </div>
    </div>
  );
};

// Backwards compatibility aliases
export const IdolLanyardCard = ScarletPassCard;
export const CrimsonClubCard = ScarletPassCard;
export const CyberCobaltCard = HapeCollectibleCard;
export const EmeraldAccessCard = CyberpunkHoloCard;
export const SolarGoldCard = EditorialAuraCard;
