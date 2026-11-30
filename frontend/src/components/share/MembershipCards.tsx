/**
 * Proofly Pro - 4 Distinct VIP Membership / Share Cards with Different Energies:
 *
 * 1. "IdolLanyardCard" (Festive Idol VIP Tour Pass - Lanyard clip, bold headline, star emblem, concert access)
 * 2. "HapeCollectibleCard" (3D NFT Collectible - Exact match to Hape #67 with electric blue backdrop, floating 3D icons, dark rounded card, rarity pill, stats distribution container)
 * 3. "CyberpunkHoloCard" (Neo-Tokyo Obsidian Hologram - Iridescent foil border, glitch HUD, cyber scanlines, barcode)
 * 4. "EditorialAuraCard" (Vogue Luxe Journal - High-fashion editorial cover, cream & gold foil, polaroid art print, wax seal)
 */

import React from 'react';
import { Flame, Star, Sparkles, Shield, QrCode, Barcode, Check, Zap, Cpu, Award } from 'lucide-react';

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
// CARD 1: IDOL LANYARD PASS (Festive Tour / Idol Concert Access)
// -------------------------------------------------------------
export const IdolLanyardCard: React.FC<CardProps> = ({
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
      className="relative w-[340px] h-[580px] rounded-[32px] p-0 flex flex-col justify-between overflow-hidden select-none bg-[#FFFFFF] text-[#0A0A0A] shadow-[0_25px_60px_-15px_rgba(220,38,38,0.4)] border border-[#E5E7EB]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Top Lanyard Clip Hole */}
      <div className="absolute top-2.5 inset-x-0 flex justify-center z-20 pointer-events-none">
        <div className="w-12 h-2.5 rounded-full bg-[#111827]/80 border border-white/40 shadow-inner" />
      </div>

      {/* Top Crimson Banner Header */}
      <div className="relative pt-7 pb-3.5 px-5 bg-gradient-to-r from-[#DC2626] to-[#EF4444] text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Star Icon Badge */}
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-sm">
            <Star size={18} className="fill-white text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-black text-sm tracking-widest uppercase">
              MEMBERSHIP
            </span>
            <span className="font-bold text-[11px] tracking-widest uppercase opacity-90">
              CARD
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end font-mono">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/30 backdrop-blur-sm border border-white/20">
            VIP ACCESS
          </span>
          <span className="text-[10px] opacity-80 mt-0.5">{year} EDITION</span>
        </div>
      </div>

      {/* Background Graphic Watermark Shapes */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.06] flex items-center justify-center overflow-hidden">
        <Star size={380} className="fill-[#DC2626] text-[#DC2626] rotate-12" />
      </div>

      {/* Center ID Photo Frame */}
      <div className="relative mx-auto my-auto z-10 w-[240px] flex flex-col items-center">
        <div className="relative w-[210px] h-[240px] rounded-2xl overflow-hidden bg-black shadow-xl border-4 border-white ring-1 ring-black/10">
          <img
            src={posterImage}
            alt="Pass ID"
            className="w-full h-full object-cover"
          />
          {/* Streak Stamp Pill on photo */}
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
            <span className="px-3.5 py-1 rounded-full bg-[#DC2626] text-white text-[11px] font-black tracking-wider uppercase shadow-lg flex items-center gap-1 border border-white/25">
              <Flame size={13} className="fill-white" />
              {streak} DAY STREAK
            </span>
          </div>
        </div>
      </div>

      {/* Large Member / Tracker Name */}
      <div className="relative z-10 px-6 flex flex-col items-center text-center">
        <h2 className="font-black text-[32px] tracking-tighter uppercase leading-none text-black truncate max-w-[290px]">
          {trackerName}
        </h2>

        {/* Roles & Meta Row */}
        <div className="w-full grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-black/10 text-left">
          <div className="flex flex-col">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#9CA3AF]">
              ROLE / CATEGORY
            </span>
            <span className="font-black text-xs uppercase tracking-tight text-black truncate">
              {category}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#9CA3AF]">
              COLOR / LEVEL
            </span>
            <span className="font-black text-xs uppercase tracking-tight text-[#DC2626]">
              RED · {consistency}% PROOF
            </span>
          </div>
        </div>

        {/* Small Fine Print & Universal Logo Mock */}
        <div className="w-full pt-3 pb-4 flex items-center justify-between text-[9px] font-mono text-[#6B7280]">
          <span>PROOFLY ARCHIVE</span>
          <span className="font-bold tracking-widest uppercase">★ VERIFIED CAPTURE ★</span>
          <span>{totalPhotos} PROOFS</span>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 2: HAPE COLLECTIBLE CARD (3D NFT Trading Card / Vault Item)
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
      className="relative w-[340px] h-[580px] rounded-[36px] p-5 flex flex-col justify-between overflow-hidden select-none bg-[#1E6BFF] text-white shadow-[0_25px_60px_-15px_rgba(30,107,255,0.6)]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Floating 3D Elements in Background (Bananas / Lightning / Stars matching Hape photo) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft floating glow bubbles */}
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-[#0047FF]/40 blur-2xl" />

        {/* Floating bananas / icons like in reference */}
        <span className="absolute top-6 left-6 text-2xl opacity-40 -rotate-45 select-none">🍌</span>
        <span className="absolute top-16 right-8 text-3xl opacity-35 rotate-12 select-none">🍌</span>
        <span className="absolute bottom-20 left-4 text-3xl opacity-30 rotate-45 select-none">🍌</span>
        <span className="absolute bottom-36 right-4 text-2xl opacity-35 -rotate-12 select-none">🍌</span>
        <span className="absolute top-1/2 -left-3 text-3xl opacity-25 rotate-90 select-none">🍌</span>
        <span className="absolute top-1/2 -right-3 text-3xl opacity-25 -rotate-45 select-none">🍌</span>
      </div>

      {/* Top Micro-Bar (UI UX · 2023 in reference) */}
      <div className="relative z-10 flex items-center justify-between text-xs font-bold text-white/90 px-1 pt-1">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] tracking-wider uppercase">
            PROOF UI
          </span>
        </div>
        <span className="font-mono text-xs tracking-wider opacity-80">{year}</span>
      </div>

      {/* Center 3D Floating NFT Card */}
      <div className="relative z-10 my-auto w-full bg-[#12161A] rounded-[28px] p-4 flex flex-col border border-[#20272F] shadow-[0_25px_50px_rgba(0,0,0,0.5)]">
        {/* Top Rarity Badge Header (like "Uncommon" in reference) */}
        <div className="w-full flex items-center justify-between mb-3">
          <div className="mx-auto -mt-6 px-5 py-1.5 rounded-full bg-[#2A66FF] text-white text-[11px] font-black tracking-wider uppercase shadow-md border border-white/25">
            ★ UNCOMMON TIER ★
          </div>
        </div>

        {/* Main NFT Character / Photo Frame */}
        <div className="relative w-full h-[210px] rounded-2xl overflow-hidden bg-black/60 shadow-inner border border-white/10 group">
          <img
            src={posterImage}
            alt="Proof Artwork"
            className="w-full h-full object-cover"
          />

          {/* Top-Right Social Badge (like Reddit badge in reference) */}
          <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-xl bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-md">
            <Sparkles size={14} className="text-[#2DD4A7]" />
          </div>

          {/* Bottom Price Pill: 0.5 ETH in reference -> streak days */}
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
            <div className="px-4 py-1.5 rounded-full bg-[#181D24]/90 backdrop-blur-md text-white text-xs font-black tracking-wider border border-white/20 shadow-lg flex items-center gap-1.5">
              <Flame size={14} className="fill-[#FF6B00] text-[#FF6B00]" />
              <span>{streak} DAYS STREAK</span>
            </div>
          </div>
        </div>

        {/* NFT Title & Subtitle (like "HAPE #67" and "H HAPE PRIME") */}
        <div className="mt-3.5 flex flex-col">
          <h3 className="font-black text-xl text-white tracking-tight leading-none truncate">
            {trackerName} #{streak}
          </h3>
          <div className="flex items-center gap-1.5 mt-1.5">
            <div className="w-4 h-4 rounded-full bg-white text-black font-black text-[9px] flex items-center justify-center">
              P
            </div>
            <span className="text-[11px] font-bold text-[#8C9BAE] uppercase tracking-wider">
              PROOFLY PRIME · {userName}
            </span>
          </div>
        </div>

        {/* Bottom Inset Dark Stats Pill Box (Exact Match to Hape photo!) */}
        <div className="mt-3 p-3 rounded-2xl bg-[#0B0E11] border border-[#1A2027] grid grid-cols-2 gap-2">
          {/* Left Stat */}
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-[#667689]">Avg consistency</span>
            <span className="text-sm font-black text-white mt-0.5">{consistency}%</span>
          </div>

          {/* Right Stat with Distribution Dots */}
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

      {/* Bottom Share Actions Pill */}
      <div className="relative z-10 flex items-center justify-between px-2 text-[10px] font-mono text-white/80">
        <span>VERIFIED ON CHAIN</span>
        <span className="font-bold tracking-widest">PROOFLY.APP</span>
        <span>TOKEN #{streak}</span>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 3: CYBERPUNK OBSIDIAN HOLOGRAM (Neo-Tokyo Club / Glitch HUD)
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
      className="relative w-[340px] h-[580px] rounded-[32px] p-[2px] flex flex-col justify-between overflow-hidden select-none bg-gradient-to-br from-[#00F0FF] via-[#7928CA] to-[#FF0080] shadow-[0_25px_60px_-15px_rgba(0,240,255,0.4)]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Inner Obsidian Body */}
      <div className="relative w-full h-full rounded-[30px] bg-[#0A0D14] p-5 flex flex-col justify-between overflow-hidden text-white">
        {/* Subtle Cyber Grid Texture */}
        <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#00F0FF_1px,transparent_1px),linear-gradient(to_bottom,#00F0FF_1px,transparent_1px)] bg-[size:24px_24px]" />

        {/* Top HUD Telemetry */}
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

        {/* Center Cyber Photo with Neon Framing */}
        <div className="relative z-10 my-auto w-full flex flex-col items-center">
          <div className="relative w-full h-[240px] rounded-2xl overflow-hidden bg-black border border-[#00F0FF]/40 shadow-[0_0_25px_rgba(0,240,255,0.2)]">
            <img
              src={posterImage}
              alt="Cyber Proof"
              className="w-full h-full object-cover"
            />
            {/* Hologram scanline overlay */}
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
              // CLASSIFIED ROUTINE
            </span>
            <h2 className="font-black text-2xl text-white tracking-tight uppercase leading-none truncate">
              {trackerName}
            </h2>
          </div>

          {/* HUD Data Matrix Grid */}
          <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-white/5 border border-white/10 font-mono text-[10px]">
            <div className="flex flex-col">
              <span className="text-[#718096] text-[8px] uppercase">RECORD</span>
              <span className="font-bold text-[#00F0FF]">{longest}D MAX</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[#718096] text-[8px] uppercase">PROOFS</span>
              <span className="font-bold text-white">{totalPhotos} CAPT</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[#718096] text-[8px] uppercase">RATE</span>
              <span className="font-bold text-[#FF0080]">{consistency}%</span>
            </div>
          </div>

          {/* Barcode & Terminal Footer */}
          <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[9px] font-mono text-[#718096]">
            <span className="tracking-widest">||| |||| | ||||| |||</span>
            <span className="text-[#00F0FF] font-bold">CYBER_PASS: 0X{streak}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 4: EDITORIAL AURA (Vogue Luxe / Minimalist Film Journal)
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
      {/* Magazine Masthead */}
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
      <div className="my-auto mx-auto w-full max-w-[270px] bg-white p-3 pb-6 shadow-xl rounded-sm border border-[#E5DFD3] flex flex-col">
        <div className="w-full h-[220px] bg-[#EAE5DC] overflow-hidden">
          <img
            src={posterImage}
            alt="Fine Art Proof"
            className="w-full h-full object-cover grayscale-[15%] contrast-105"
          />
        </div>
        {/* Handwritten Style Caption */}
        <div className="mt-3 flex items-center justify-between font-serif italic text-xs text-[#5A5243] px-1">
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
              SUBJECT PROTOCOL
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
        <div className="flex items-center justify-between text-[9px] font-sans text-[#7A705E] pt-2">
          <span className="italic font-serif">"Discipline creates freedom."</span>
          <span className="font-bold uppercase tracking-wider">{userName}</span>
        </div>
      </div>
    </div>
  );
};

// Aliases for backwards compatibility
export const CrimsonClubCard = IdolLanyardCard;
export const CyberCobaltCard = HapeCollectibleCard;
export const EmeraldAccessCard = CyberpunkHoloCard;
export const SolarGoldCard = EditorialAuraCard;
