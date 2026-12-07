/**
 * Proofly - Welcome Screen (Getting Started)
 * Locked to 100dvh with zero vertical scroll on mobile & desktop.
 */

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProoflyBuddy, SpeechBubble } from '../components/common/ProoflyBuddy';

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
      <div className="shrink-0">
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

        <svg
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
        </svg>
      </div>

      {/* Playful Mascot + Handwritten Speech Bubble (flexibly fills remaining viewport height) */}
      <div className="flex-1 min-h-0 relative overflow-visible">
        <div style={{ position: 'absolute', left: -54, bottom: -26 }}>
          <ProoflyBuddy variant={2} size={290} anim="bob" />
        </div>
        <SpeechBubble
          tail="left"
          style={{
            position: 'absolute',
            left: 10,
            bottom: 20,
            maxWidth: 190,
            transform: 'rotate(-3deg)',
          }}
        >
          One photo a day. One streak!
        </SpeechBubble>
      </div>

      <div className="relative z-10 flex flex-col shrink-0 pt-2">
        <Link to="/signup" className="btn" style={{ background: '#4CBB5F', color: '#10200F' }}>
          Get started
        </Link>
        <div className="text-center mt-1">
          <Link
            to="/login"
            className="inline-block text-[15.5px] font-semibold py-2.5 px-3 text-[#F3F0DD] hover:opacity-80 transition-opacity"
          >
            I’ve already an account
          </Link>
        </div>
      </div>
    </div>
  );
};
