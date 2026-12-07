/**
 * Proofly - Welcome Screen (Getting Started)
 * Locked to 100dvh with zero vertical scroll on mobile & desktop.
 */

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ProoflyBuddy, SpeechBubble } from '../components/common/ProoflyBuddy';
import { X_SPRING, X_SOFT_SPRING, X_EASE } from '../components/common/MotionPrimitives';

export const WelcomePage: React.FC = () => {
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  return (
    <div
      className="app-container fd h-[100dvh] max-h-[100dvh] min-h-0 flex flex-col justify-between relative overflow-hidden overscroll-none box-border"
      style={{
        background: '#1B1C18',
        color: '#F3F0DD',
        padding:
          'calc(env(safe-area-inset-top, 0px) + 18px) 24px calc(env(safe-area-inset-bottom, 0px) + 18px)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: X_EASE }}
        className="shrink-0"
      >
        <div
          style={{
            fontFamily: 'Archivo, sans-serif',
            fontWeight: 800,
            fontSize: 20,
            letterSpacing: '-0.01em',
          }}
        >
          proofly<span style={{ color: '#4CBB5F' }}>.</span>
        </div>

        <h1
          className="d"
          style={{
            fontSize: 'clamp(38px, 11vw, 54px)',
            margin: '18px 0 0',
            color: '#F3F0DD',
            textTransform: 'uppercase',
          }}
        >
          Proof of
          <br />
          <span style={{ color: '#4CBB5F' }}>every small</span>
          <br />
          step.
        </h1>

        <motion.svg
          initial={{ scaleX: 0, originX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, delay: 0.16, ease: X_EASE }}
          aria-hidden="true"
          width="140"
          height="14"
          viewBox="0 0 150 14"
          style={{ marginTop: 8, display: 'block' }}
        >
          <path
            d="M2 8 Q12 0 22 8 T42 8 T62 8 T82 8 T102 8 T122 8 T142 8"
            stroke="#4CBB5F"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
        </motion.svg>
      </motion.div>

      {/* Playful Mascot + Handwritten Speech Bubble (flexibly fills remaining viewport height) */}
      <div className="flex-1 min-h-0 relative overflow-visible">
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ ...X_SOFT_SPRING, delay: 0.08 }}
          whileTap={{ scale: 0.94, rotate: -3 }}
          style={{ position: 'absolute', left: -54, bottom: -26, cursor: 'pointer' }}
        >
          <ProoflyBuddy variant={2} size={290} anim="bob" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
          animate={{ opacity: 1, scale: 1, rotate: -3 }}
          transition={{ ...X_SOFT_SPRING, delay: 0.18 }}
          style={{
            position: 'absolute',
            left: 10,
            bottom: 20,
            maxWidth: 190,
          }}
        >
          <SpeechBubble tail="left">
            One photo a day. One streak!
          </SpeechBubble>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.15, ease: X_EASE }}
        className="relative z-10 flex flex-col shrink-0 pt-2"
      >
        <motion.div whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.96 }} transition={X_SPRING}>
          <Link to="/signup" className="btn" style={{ background: '#4CBB5F', color: '#10200F' }}>
            Get started
          </Link>
        </motion.div>
        <div className="text-center mt-1">
          <Link
            to="/login"
            className="inline-block text-[15.5px] font-semibold py-2.5 px-3 text-[#F3F0DD] hover:opacity-80 transition-opacity"
          >
            I’ve already an account
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
