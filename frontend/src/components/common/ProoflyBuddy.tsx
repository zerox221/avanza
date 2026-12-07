/**
 * Proofly Geometric Buddy Mascots & Speech Bubble
 * Faithfully matches Proofly.dc.html SVGs (Pentagon, Triangle, Pill, Jar)
 */

import React from 'react';
import { Tracker } from '../../types';

export type BuddyVariant = 0 | 1 | 2 | 3;

interface ProoflyBuddyProps {
  variant?: BuddyVariant | number;
  size?: number;
  withArms?: boolean;
  anim?: 'bob' | 'bob2' | 'wig' | 'none';
  className?: string;
}

export function getBuddyIndex(tracker?: Partial<Tracker> | null, fallbackIndex = 0): BuddyVariant {
  if (tracker?.coverIcon && tracker.coverIcon.startsWith('buddy:')) {
    const parsed = parseInt(tracker.coverIcon.replace('buddy:', ''), 10);
    if (parsed >= 0 && parsed <= 3) return parsed as BuddyVariant;
  }
  if (tracker?._id) {
    let sum = 0;
    for (let i = 0; i < tracker._id.length; i++) {
      sum += tracker._id.charCodeAt(i);
    }
    return (sum % 4) as BuddyVariant;
  }
  return (Math.abs(fallbackIndex) % 4) as BuddyVariant;
}

export const ProoflyBuddy: React.FC<ProoflyBuddyProps> = ({
  variant = 0,
  size = 64,
  withArms = false,
  anim = 'none',
  className = '',
}) => {
  const v = ((Math.abs(variant) % 4) as BuddyVariant);
  const animClass = anim === 'bob' ? 'bob' : anim === 'bob2' ? 'bob2' : anim === 'wig' ? 'wig' : '';

  return (
    <div className={`${animClass} ${className}`} style={{ width: size, height: size, flexShrink: 0 }}>
      {v === 0 && (
        <svg aria-hidden="true" width={size} height={size} viewBox="-6 0 112 100" style={{ display: 'block', overflow: 'visible' }}>
          {withArms && (
            <>
              <path d="M12 58 Q-2 44 6 28" stroke="#3F9A4B" strokeWidth="9" strokeLinecap="round" fill="none" />
              <path d="M88 58 Q102 44 94 28" stroke="#3F9A4B" strokeWidth="9" strokeLinecap="round" fill="none" />
            </>
          )}
          <path d="M50 8 L90 38 L75 88 L25 88 L10 38 Z" fill="#3F9A4B" stroke="#3F9A4B" strokeWidth="10" strokeLinejoin="round" />
          <circle cx="38" cy="50" r="4.4" fill="#1E2019" />
          <circle cx="62" cy="50" r="4.4" fill="#1E2019" />
          <path d="M40 65 Q50 76 60 65" stroke="#1E2019" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="29" cy="57" r="4.2" fill="#FF8FB1" opacity=".55" />
          <circle cx="71" cy="57" r="4.2" fill="#FF8FB1" opacity=".55" />
        </svg>
      )}

      {v === 1 && (
        <svg aria-hidden="true" width={size} height={size} viewBox="-6 0 112 100" style={{ display: 'block', overflow: 'visible' }}>
          {withArms && (
            <>
              <path d="M12 58 Q-2 44 6 28" stroke="#6CC17A" strokeWidth="9" strokeLinecap="round" fill="none" />
              <path d="M88 58 Q102 44 94 28" stroke="#6CC17A" strokeWidth="9" strokeLinecap="round" fill="none" />
            </>
          )}
          <path d="M50 12 L90 84 L10 84 Z" fill="#6CC17A" stroke="#6CC17A" strokeWidth="12" strokeLinejoin="round" />
          <circle cx="38" cy="63" r="4.4" fill="#1E2019" />
          <circle cx="62" cy="63" r="4.4" fill="#1E2019" />
          <path d="M40 76 Q50 87 60 76" stroke="#1E2019" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="29" cy="70" r="4.2" fill="#FF8FB1" opacity=".55" />
          <circle cx="71" cy="70" r="4.2" fill="#FF8FB1" opacity=".55" />
        </svg>
      )}

      {v === 2 && (
        <svg aria-hidden="true" width={size} height={size} viewBox="-6 0 112 100" style={{ display: 'block', overflow: 'visible' }}>
          {withArms && (
            <>
              <path d="M12 58 Q-2 44 6 28" stroke="#2F8A44" strokeWidth="9" strokeLinecap="round" fill="none" />
              <path d="M88 58 Q102 44 94 28" stroke="#2F8A44" strokeWidth="9" strokeLinecap="round" fill="none" />
            </>
          )}
          <rect x="6" y="22" width="88" height="62" rx="31" fill="#2F8A44" />
          <circle cx="38" cy="52" r="4.4" fill="#1E2019" />
          <circle cx="62" cy="52" r="4.4" fill="#1E2019" />
          <path d="M40 67 Q50 78 60 67" stroke="#1E2019" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="29" cy="59" r="4.2" fill="#FF8FB1" opacity=".55" />
          <circle cx="71" cy="59" r="4.2" fill="#FF8FB1" opacity=".55" />
        </svg>
      )}

      {v === 3 && (
        <svg aria-hidden="true" width={size} height={size} viewBox="-6 0 112 100" style={{ display: 'block', overflow: 'visible' }}>
          {withArms && (
            <>
              <path d="M12 58 Q-2 44 6 28" stroke="#7CC6EE" strokeWidth="9" strokeLinecap="round" fill="none" />
              <path d="M88 58 Q102 44 94 28" stroke="#7CC6EE" strokeWidth="9" strokeLinecap="round" fill="none" />
            </>
          )}
          <path d="M24 14 H76 L82 84 Q82 90 76 90 H24 Q18 90 18 84 Z" fill="#7CC6EE" stroke="#7CC6EE" strokeWidth="6" strokeLinejoin="round" />
          <path d="M20 38 H80" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
          <circle cx="38" cy="56" r="4.4" fill="#1E2019" />
          <circle cx="62" cy="56" r="4.4" fill="#1E2019" />
          <path d="M40 70 Q50 81 60 70" stroke="#1E2019" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="29" cy="63" r="4.2" fill="#FF8FB1" opacity=".55" />
          <circle cx="71" cy="63" r="4.2" fill="#FF8FB1" opacity=".55" />
        </svg>
      )}
    </div>
  );
};

interface SpeechBubbleProps {
  children: React.ReactNode;
  tail?: 'left' | 'right';
  className?: string;
  style?: React.CSSProperties;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  children,
  tail = 'left',
  className = '',
  style,
}) => (
  <div className={`bub ${tail === 'right' ? 'r' : ''} ${className}`} style={style}>
    {children}
  </div>
);
