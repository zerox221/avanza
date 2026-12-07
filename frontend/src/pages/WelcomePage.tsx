/**
 * Proofly - Welcome Screen
 * Exact match to Proofly.dc.html Welcome screen (#1B1C18, Archivo uppercase, wavy green stroke, bobbing green pill buddy + Caveat speech bubble)
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ProoflyBuddy, SpeechBubble } from '../components/common/ProoflyBuddy';

export const WelcomePage: React.FC = () => {
  return (
    <div
      className="app-container fd min-h-screen flex flex-col justify-between relative overflow-hidden"
      style={{
        background: '#1B1C18',
        color: '#F3F0DD',
        padding: 'calc(env(safe-area-inset-top, 0px) + 22px) 24px calc(env(safe-area-inset-bottom, 0px) + 26px)',
      }}
    >
      <div>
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
            fontSize: 56,
            margin: '26px 0 0',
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
          width="150"
          height="14"
          viewBox="0 0 150 14"
          style={{ marginTop: 10, display: 'block' }}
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

      {/* Playful Mascot + Handwritten Speech Bubble */}
      <div className="flex-1 relative min-h-[250px]">
        <div style={{ position: 'absolute', left: -60, bottom: -30 }}>
          <ProoflyBuddy variant={2} size={330} anim="bob" />
        </div>
        <SpeechBubble
          tail="left"
          style={{
            position: 'absolute',
            left: 12,
            bottom: 26,
            maxWidth: 195,
            transform: 'rotate(-3deg)',
          }}
        >
          One photo a day. One streak!
        </SpeechBubble>
      </div>

      <div className="relative z-10 flex flex-col">
        <Link to="/signup" className="btn" style={{ background: '#4CBB5F', color: '#10200F' }}>
          Get started
        </Link>
        <div className="text-center mt-2">
          <Link
            to="/login"
            className="inline-block text-[16px] font-semibold py-3.5 px-3 text-[#F3F0DD] hover:opacity-80 transition-opacity"
          >
            I’ve already an account
          </Link>
        </div>
      </div>
    </div>
  );
};
