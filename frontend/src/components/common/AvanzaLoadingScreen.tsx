import React from 'react';
import { motion } from 'framer-motion';

export const AvanzaLoadingScreen: React.FC<{ message?: string }> = ({
  message = 'Loading your visual journey...',
}) => {
  return (
    <div className="min-h-screen bg-[#101114] flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: [0.92, 1.05, 0.95], opacity: 1 }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        className="relative flex items-center justify-center mb-6"
      >
        {/* Soft background glow */}
        <div className="absolute w-24 h-24 rounded-full bg-[#2547E8]/25 blur-xl -z-10 animate-pulse" />

        {/* Custom Avanza squircle brand icon */}
        <img
          src="/pwa-192x192.png"
          alt="Avanza"
          className="w-16 h-16 rounded-[22px] shadow-2xl shadow-black/80 border border-white/10 object-cover"
        />
      </motion.div>

      <div className="flex flex-col items-center gap-1.5">
        <span className="font-sora font-bold text-lg text-[#EEF0F2] tracking-tight">
          avanza<span className="text-[#C6F04A]">.</span>
        </span>
        <span className="text-xs text-[#55606D] font-medium tracking-wide">
          {message}
        </span>
      </div>

      <div className="mt-6 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-[#2547E8] animate-ping" />
        <span className="w-2 h-2 rounded-full bg-[#C6F04A] animate-pulse" />
        <span className="w-2 h-2 rounded-full bg-[#5F31C4] animate-pulse" />
      </div>
    </div>
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="px-5 flex flex-col gap-8 pt-2 animate-pulse">
      {/* Greeting Skeleton */}
      <div className="flex flex-col gap-2">
        <div className="w-28 h-4 rounded bg-[#1C1F26]" />
        <div className="w-64 h-10 rounded bg-[#1C1F26]" />
      </div>

      {/* Bento Grid Skeleton */}
      <div className="grid grid-cols-2 gap-3">
        <div className="row-span-2 rounded-[24px] bg-[#16181D] border border-[#23262D] p-5 min-h-[170px] flex flex-col justify-between">
          <div className="w-20 h-3 rounded bg-[#23262D]" />
          <div className="w-24 h-14 rounded bg-[#23262D]" />
        </div>
        <div className="rounded-[24px] bg-[#16181D] border border-[#23262D] p-4 min-h-[82px] flex flex-col justify-between">
          <div className="w-14 h-3 rounded bg-[#23262D]" />
          <div className="w-16 h-8 rounded bg-[#23262D]" />
        </div>
        <div className="rounded-[24px] bg-[#16181D] border border-[#23262D] p-4 min-h-[82px] flex flex-col justify-between">
          <div className="w-14 h-3 rounded bg-[#23262D]" />
          <div className="w-16 h-8 rounded bg-[#23262D]" />
        </div>
      </div>

      {/* List Skeleton */}
      <div className="flex flex-col gap-3">
        <div className="w-20 h-5 rounded bg-[#1C1F26]" />
        <div className="w-full h-16 rounded-[18px] bg-[#16181D] border border-[#23262D]" />
        <div className="w-full h-16 rounded-[18px] bg-[#16181D] border border-[#23262D]" />
      </div>

      {/* My Progress 2-Column Grid Skeleton */}
      <div className="flex flex-col gap-3">
        <div className="w-28 h-5 rounded bg-[#1C1F26]" />
        <div className="grid grid-cols-2 gap-3">
          <div className="w-full aspect-[3/4.2] rounded-[24px] bg-[#16181D] border border-[#23262D]" />
          <div className="w-full aspect-[3/4.2] rounded-[24px] bg-[#16181D] border border-[#23262D]" />
        </div>
      </div>
    </div>
  );
};
