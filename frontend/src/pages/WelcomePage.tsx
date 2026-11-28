import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { WelcomeIllustration } from '../components/auth/WelcomeIllustration';

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="app-container flex flex-col justify-between px-6 pt-[30px] pb-6 min-h-screen text-center select-none bg-[var(--bg)] text-[var(--tx)]">
      {/* Top Group: Centered Wordmark */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="flex items-center justify-center gap-1.5 pt-1"
      >
        <span className="font-sora font-bold text-[26px] tracking-[-0.02em] text-[var(--tx)]">
          avanza<span className="text-[#C6F04A]">.</span>
        </span>
      </motion.div>

      {/* Middle Group: Hand-Drawn Crayon Scene Illustration & Headline */}
      <div className="flex flex-col items-center my-auto py-4">
        {/* Animated Sprout & Milestone Flower SVG Illustration */}
        <div className="w-full flex justify-center mb-[26px]">
          <WelcomeIllustration />
        </div>

        {/* Headline: "Proof of every small step." (Sora 700, 38px / 1.08, -0.035em) */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          className="font-sora font-bold text-[36px] sm:text-[38px] leading-[1.08] tracking-[-0.035em] text-[var(--tx)] max-w-[320px]"
        >
          Proof of every
          <br />
          small step.
        </motion.h1>

        {/* Subline: "One photo a day. One streak." (Manrope 15/1.5, Steel --tx2, 12px below) */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.58, ease: [0.2, 0.8, 0.2, 1] }}
          className="font-sans text-[15px] leading-[1.5] text-[var(--tx2)] mt-3"
        >
          One photo a day. One streak.
        </motion.p>
      </div>

      {/* Bottom Group: CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.85, ease: 'easeOut' }}
        className="flex flex-col gap-2 w-full pt-4"
      >
        {/* Primary "Get started" button (h=52, radius=12, Electric --pr fill, white 15/500) */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate('/register')}
          className="w-full h-[52px] rounded-[12px] bg-[#2547E8] text-white text-[15px] font-medium flex items-center justify-center shadow-lg shadow-[#2547E8]/25 hover:bg-[#1e3cd4] transition-colors"
        >
          Get started
        </motion.button>

        {/* Secondary "I already have an account" link (14.5/500, color --tx, 44px+ touch target) */}
        <Link
          to="/login"
          className="w-full py-[14px] px-[10px] text-[14.5px] font-medium text-[var(--tx)] hover:text-[#2547E8] transition-colors flex items-center justify-center active:scale-[0.98]"
        >
          I already have an account
        </Link>
      </motion.div>
    </div>
  );
};
