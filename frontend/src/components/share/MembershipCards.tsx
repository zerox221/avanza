/**
 * Proofly Pro - 4 Aesthetic VIP Pass / Membership Card Components
 * Inspired by concert VIP lanyard passes, idol membership cards, and brutalist club access credentials:
 *
 * 1. "CrimsonClub" (Red / Scarlet Energy - Bold, passionate, intense, star emblem, high-energy festival pass)
 * 2. "CyberCobalt" (Electric Blue / Tech Energy - Futuristic, clean typography, holographic foil accents)
 * 3. "EmeraldAccess" (Acid/Mint Green / High-Discipline Energy - Underground raver / streetwear all-access pass)
 * 4. "SolarGold" (Warm Ochre / Gold Energy - Premium exclusive membership, sunburst glow, retro backstage feel)
 */

import React from 'react';
import { Flame, Star, Sparkles, Shield, QrCode, Barcode, Check } from 'lucide-react';

interface CardProps {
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
// CARD 1: CRIMSON CLUB (Passionate, Bold Festival / VIP Pass)
// -------------------------------------------------------------
export const CrimsonClubCard: React.FC<CardProps> = ({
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
      className="relative w-[340px] h-[580px] rounded-[32px] p-0 flex flex-col justify-between overflow-hidden select-none bg-[#FFFFFF] text-[#0A0A0A] shadow-[0_25px_60px_-15px_rgba(220,38,38,0.35)] border border-[#E5E7EB]"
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

      {/* Background Graphic Watermark Shapes (Like in reference) */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.06] flex items-center justify-center overflow-hidden">
        <Star size={380} className="fill-[#DC2626] text-[#DC2626] rotate-12" />
      </div>

      {/* Center ID Photo Frame */}
      <div className="relative mx-auto my-auto z-10 w-[240px] flex flex-col items-center">
        <div className="relative w-[210px] h-[240px] rounded-2xl overflow-hidden bg-black shadow-xl border-4 border-white ring-1 ring-black/10">
          <img
            src={posterImage}
            alt="Tracker Poster"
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

      {/* Large Member / Tracker Name (Exact Reference Typography) */}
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
// CARD 2: CYBER COBALT (Futuristic Blue, Tech & Electronic Energy)
// -------------------------------------------------------------
export const CyberCobaltCard: React.FC<CardProps> = ({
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
      className="relative w-[340px] h-[580px] rounded-[32px] p-0 flex flex-col justify-between overflow-hidden select-none bg-[#090D16] text-white shadow-[0_25px_60px_-15px_rgba(37,99,235,0.45)] border border-[#1E293B]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Top Clip Hole */}
      <div className="absolute top-2.5 inset-x-0 flex justify-center z-20 pointer-events-none">
        <div className="w-12 h-2.5 rounded-full bg-black/90 border border-white/20 shadow-inner" />
      </div>

      {/* Top Cobalt Banner */}
      <div className="relative pt-7 pb-3.5 px-5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-sm">
            <Sparkles size={18} className="fill-white text-white" />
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
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/40 backdrop-blur-sm border border-white/20">
            PRO PASS
          </span>
          <span className="text-[10px] text-blue-100 mt-0.5">{year} DEPT</span>
        </div>
      </div>

      {/* Cyber Circuit Lines / Watermark in Background */}
      <div className="absolute inset-0 pointer-events-none opacity-10 flex items-center justify-center">
        <div className="w-72 h-72 rounded-full border-4 border-dashed border-[#60A5FA] animate-spin-slow" />
      </div>

      {/* Center Image with Neon Corner Accents */}
      <div className="relative mx-auto my-auto z-10 w-[240px] flex flex-col items-center">
        <div className="relative w-[210px] h-[240px] rounded-2xl overflow-hidden bg-black shadow-2xl border-2 border-[#3B82F6]/60">
          <img
            src={posterImage}
            alt="Tracker Poster"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-transparent to-transparent opacity-80" />

          {/* Floating Pill */}
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
            <span className="px-3.5 py-1 rounded-full bg-[#3B82F6] text-white text-[11px] font-black tracking-wider uppercase shadow-lg flex items-center gap-1.5 border border-white/30">
              <Flame size={13} className="fill-white" />
              {streak} DAYS ON FIRE
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Identity & Specs */}
      <div className="relative z-10 px-6 flex flex-col items-center text-center">
        <h2 className="font-black text-[32px] tracking-tighter uppercase leading-none text-white truncate max-w-[290px]">
          {trackerName}
        </h2>

        {/* Roles Grid */}
        <div className="w-full grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10 text-left">
          <div className="flex flex-col">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">
              ROLE / CATEGORY
            </span>
            <span className="font-black text-xs uppercase tracking-tight text-white truncate">
              {category}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#64748B]">
              COLOR / LEVEL
            </span>
            <span className="font-black text-xs uppercase tracking-tight text-[#60A5FA]">
              BLUE · #{streak} STREAK
            </span>
          </div>
        </div>

        {/* Barcode & Fine Print */}
        <div className="w-full pt-3 pb-4 flex items-center justify-between text-[9px] font-mono text-[#64748B]">
          <span>PRFLY-PASS</span>
          <span className="tracking-widest uppercase font-bold text-white/70">||||| | |||| ||| |||||</span>
          <span>{totalPhotos} PROOFS</span>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 3: EMERALD ACCESS (High-Discipline Green, All-Access Pass)
// -------------------------------------------------------------
export const EmeraldAccessCard: React.FC<CardProps> = ({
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
      className="relative w-[340px] h-[580px] rounded-[32px] p-0 flex flex-col justify-between overflow-hidden select-none bg-[#FFFFFF] text-black shadow-[0_25px_60px_-15px_rgba(16,185,129,0.35)] border border-[#E5E7EB]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Top Clip Hole */}
      <div className="absolute top-2.5 inset-x-0 flex justify-center z-20 pointer-events-none">
        <div className="w-12 h-2.5 rounded-full bg-[#111827]/80 border border-white/40 shadow-inner" />
      </div>

      {/* Top Emerald Green Banner */}
      <div className="relative pt-7 pb-3.5 px-5 bg-gradient-to-r from-[#059669] to-[#10B981] text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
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
            ALL ACCESS
          </span>
          <span className="text-[10px] opacity-80 mt-0.5">{year} VERIFIED</span>
        </div>
      </div>

      {/* Background Graphic Watermark */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.06] flex items-center justify-center">
        <div className="w-64 h-64 border-8 border-[#059669] rotate-45" />
      </div>

      {/* Center Image */}
      <div className="relative mx-auto my-auto z-10 w-[240px] flex flex-col items-center">
        <div className="relative w-[210px] h-[240px] rounded-2xl overflow-hidden bg-black shadow-xl border-4 border-white ring-1 ring-black/10">
          <img
            src={posterImage}
            alt="Tracker Poster"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
            <span className="px-3.5 py-1 rounded-full bg-[#059669] text-white text-[11px] font-black tracking-wider uppercase shadow-lg flex items-center gap-1 border border-white/25">
              <Check size={13} strokeWidth={3} />
              {streak} DAYS ACTIVE
            </span>
          </div>
        </div>
      </div>

      {/* Large Member / Tracker Name */}
      <div className="relative z-10 px-6 flex flex-col items-center text-center">
        <h2 className="font-black text-[32px] tracking-tighter uppercase leading-none text-black truncate max-w-[290px]">
          {trackerName}
        </h2>

        {/* Roles Grid */}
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
            <span className="font-black text-xs uppercase tracking-tight text-[#059669]">
              GREEN · {longest}D RECORD
            </span>
          </div>
        </div>

        {/* Small Fine Print */}
        <div className="w-full pt-3 pb-4 flex items-center justify-between text-[9px] font-mono text-[#6B7280]">
          <span>PROOFLY PASS</span>
          <span className="font-bold tracking-widest uppercase">★ 100% DISCIPLINE ★</span>
          <span>{totalPhotos} PROOFS</span>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// CARD 4: SOLAR GOLD (Warm Gold / Backstage Pass Energy)
// -------------------------------------------------------------
export const SolarGoldCard: React.FC<CardProps> = ({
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
      className="relative w-[340px] h-[580px] rounded-[32px] p-0 flex flex-col justify-between overflow-hidden select-none bg-[#FFFFFF] text-black shadow-[0_25px_60px_-15px_rgba(234,179,8,0.35)] border border-[#E5E7EB]"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Top Clip Hole */}
      <div className="absolute top-2.5 inset-x-0 flex justify-center z-20 pointer-events-none">
        <div className="w-12 h-2.5 rounded-full bg-[#111827]/80 border border-white/40 shadow-inner" />
      </div>

      {/* Top Solar Gold Banner */}
      <div className="relative pt-7 pb-3.5 px-5 bg-gradient-to-r from-[#EAB308] to-[#F59E0B] text-black flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-black/15 backdrop-blur-md flex items-center justify-center border border-black/20 shadow-sm">
            <Star size={18} className="fill-black text-black" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-black text-sm tracking-widest uppercase text-black">
              MEMBERSHIP
            </span>
            <span className="font-bold text-[11px] tracking-widest uppercase opacity-85 text-black">
              CARD
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end font-mono">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black text-white shadow-sm">
            GOLD TIER
          </span>
          <span className="text-[10px] font-bold opacity-80 mt-0.5 text-black/80">{year} SEASON</span>
        </div>
      </div>

      {/* Background Graphic Watermark */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.06] flex items-center justify-center">
        <Star size={380} className="fill-[#F59E0B] text-[#F59E0B] -rotate-12" />
      </div>

      {/* Center Image */}
      <div className="relative mx-auto my-auto z-10 w-[240px] flex flex-col items-center">
        <div className="relative w-[210px] h-[240px] rounded-2xl overflow-hidden bg-black shadow-xl border-4 border-white ring-1 ring-black/10">
          <img
            src={posterImage}
            alt="Tracker Poster"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
            <span className="px-3.5 py-1 rounded-full bg-[#EAB308] text-black text-[11px] font-black tracking-wider uppercase shadow-lg flex items-center gap-1 border border-white/40">
              <Flame size={13} className="fill-black" />
              {streak} DAYS GOLD
            </span>
          </div>
        </div>
      </div>

      {/* Large Member / Tracker Name */}
      <div className="relative z-10 px-6 flex flex-col items-center text-center">
        <h2 className="font-black text-[32px] tracking-tighter uppercase leading-none text-black truncate max-w-[290px]">
          {trackerName}
        </h2>

        {/* Roles Grid */}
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
            <span className="font-black text-xs uppercase tracking-tight text-[#D97706]">
              YELLOW · {consistency}% PROOF
            </span>
          </div>
        </div>

        {/* Small Fine Print */}
        <div className="w-full pt-3 pb-4 flex items-center justify-between text-[9px] font-mono text-[#6B7280]">
          <span>PROOFLY GOLD</span>
          <span className="font-bold tracking-widest uppercase">★ GOLD MEMBERSHIP ★</span>
          <span>{totalPhotos} PROOFS</span>
        </div>
      </div>
    </div>
  );
};
