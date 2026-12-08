/**
 * Proofly - Branded Loading Screens, Shimmer Image Loader & Page Skeletons
 * Ensures every screen and image shows a cohesive Cream & Green Buddy loading screen instead of bare spinners.
 */

import React, { useState, useEffect, useRef } from 'react';
import { ProoflyBuddy, SpeechBubble } from './ProoflyBuddy';

/* =========================================================
   1. Full-Screen Branded Proofly Loading Screen
   ========================================================= */
interface ProoflyLoadingScreenProps {
  message?: string;
  bubble?: string;
  dark?: boolean;
}

export const ProoflyLoadingScreen: React.FC<ProoflyLoadingScreenProps> = ({
  message = 'Loading your streaks...',
  bubble = 'Hold on, getting ready!',
  dark = false,
}) => {
  return (
    <div
      className="app-container h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col items-center justify-center p-6 text-center fd"
      style={dark ? { background: '#1B1C18', color: '#F3F0DD' } : undefined}
    >
      <div className="relative flex flex-col items-center">
        <SpeechBubble
          tail="left"
          style={{ marginBottom: 14, transform: 'rotate(-2deg)' }}
        >
          {bubble}
        </SpeechBubble>

        <ProoflyBuddy variant={0} size={112} withArms anim="bob" />

        <div
          className="mt-2 w-24 h-2.5 rounded-full"
          style={{ background: dark ? '#F3F0DD' : 'var(--tx)', opacity: 0.12 }}
        />
      </div>

      <div className="mt-6 font-extrabold text-[22px] tracking-[-0.02em]">
        proofly<span style={{ color: 'var(--pr)' }}>.</span>
      </div>
      <div
        className="mt-1 text-[14px] font-medium"
        style={{ color: dark ? '#A8A895' : 'var(--tx2)' }}
      >
        {message}
      </div>

      {/* Smooth green progress bar */}
      <div
        className="mt-5 w-44 h-2 rounded-full overflow-hidden"
        style={{ background: dark ? '#2A2B26' : 'var(--card)' }}
      >
        <div className="loading-bar-thumb" />
      </div>
    </div>
  );
};

/* =========================================================
   2. ProoflyImage - Shimmer & Mascot Loading Screen for Every <img>
   ========================================================= */
interface ProoflyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  wrapperClassName?: string;
  showBuddyPlaceholder?: boolean;
  fallbackVariant?: number;
  loadingLabel?: string;
  isPending?: boolean;
}

export const ProoflyImage: React.FC<ProoflyImageProps> = ({
  src,
  alt = '',
  className = '',
  wrapperClassName = 'w-full h-full',
  showBuddyPlaceholder = false,
  fallbackVariant = 2,
  loadingLabel,
  isPending = false,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    // If image is already cached in browser memory, reveal immediately
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  // While waiting on server image URL (stripped from light cache), show shimmer loading state
  if (!src && isPending) {
    return (
      <div className={`relative overflow-hidden ${wrapperClassName}`}>
        <div className="absolute inset-0 shimmer flex flex-col items-center justify-center gap-2 z-[1]">
          {showBuddyPlaceholder && (
            <>
              <ProoflyBuddy variant={fallbackVariant} size={46} anim="bob" />
              {loadingLabel && (
                <span className="text-[12px] font-bold text-[var(--tx2)]">
                  {loadingLabel}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center bg-[var(--card)] ${wrapperClassName}`}
      >
        <ProoflyBuddy variant={fallbackVariant} size={showBuddyPlaceholder ? 56 : 24} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {/* Shimmer loading screen until image finishes decoding */}
      {!loaded && (
        <div className="absolute inset-0 shimmer flex flex-col items-center justify-center gap-2 z-[1]">
          {showBuddyPlaceholder && (
            <>
              <ProoflyBuddy variant={fallbackVariant} size={46} anim="bob" />
              {loadingLabel && (
                <span className="text-[12px] font-bold text-[var(--tx2)]">
                  {loadingLabel}
                </span>
              )}
            </>
          )}
        </div>
      )}

      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        className={`${className} transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        {...rest}
      />
    </div>
  );
};

/* =========================================================
   3. Page-Matched Skeleton Loading Screens
   ========================================================= */
export const HomeSkeleton: React.FC = () => (
  <div className="flex flex-col gap-3 mt-2.5">
    {[0, 1].map((i) => (
      <div
        key={i}
        className="flex items-center gap-3 bg-[var(--card)] rounded-[24px] p-3 pr-3.5"
      >
        <div className="w-[50px] h-[50px] rounded-full shimmer shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-4 w-32 rounded-full shimmer" />
          <div className="h-3 w-20 rounded-full shimmer" />
        </div>
        <div className="h-9 w-20 rounded-full shimmer shrink-0" />
      </div>
    ))}

    <div className="h-6 w-28 rounded-full shimmer mt-5" />
    <div className="bg-[var(--card)] rounded-[28px] p-3 pb-4 flex flex-col gap-3">
      <div className="flex items-center gap-2.5 px-1">
        <div className="w-[38px] h-[38px] rounded-full shimmer shrink-0" />
        <div className="flex-1 flex flex-col gap-1.5">
          <div className="h-4 w-28 rounded-full shimmer" />
          <div className="h-3 w-20 rounded-full shimmer" />
        </div>
      </div>
      <div className="w-full h-[250px] rounded-[22px] shimmer flex items-center justify-center">
        <ProoflyBuddy variant={0} size={56} anim="bob" />
      </div>
    </div>
  </div>
);

export const TrackersSkeleton: React.FC = () => (
  <div className="flex flex-col gap-3 mt-[22px]">
    {[0, 1, 2].map((i) => (
      <div key={i} className="bg-[var(--card)] rounded-[28px] p-3.5 flex flex-col gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-[72px] h-[72px] rounded-[24px] shimmer shrink-0 flex items-center justify-center">
            <ProoflyBuddy variant={i} size={42} />
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-5 w-36 rounded-full shimmer" />
            <div className="h-3.5 w-28 rounded-full shimmer" />
            <div className="h-3.5 w-24 rounded-full shimmer" />
          </div>
        </div>
        <div className="flex gap-2 pl-[86px]">
          <div className="h-8 w-20 rounded-full shimmer" />
          <div className="h-8 w-16 rounded-full shimmer" />
        </div>
      </div>
    ))}
  </div>
);

export const TrackerDetailSkeleton: React.FC = () => (
  <div className="app-container min-h-screen px-4 pt-4 fd">
    <div className="flex items-center justify-between">
      <div className="w-[42px] h-[42px] rounded-full shimmer" />
      <div className="h-5 w-32 rounded-full shimmer" />
      <div className="w-[42px] h-[42px] rounded-full shimmer" />
    </div>

    <div className="h-[240px] flex flex-col items-center justify-center gap-3 mt-2">
      <SpeechBubble tail="left" style={{ transform: 'rotate(-2deg)' }}>
        Loading stats...
      </SpeechBubble>
      <ProoflyBuddy variant={0} size={130} withArms anim="bob" />
    </div>

    <div className="h-14 rounded-[20px] shimmer" />
    <div className="h-2.5 rounded-full shimmer mt-2.5 mx-1" />
    <div className="h-12 rounded-full shimmer my-4" />

    <div className="flex flex-col gap-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-16 rounded-[20px] shimmer" />
      ))}
    </div>
  </div>
);

export const CompareSkeleton: React.FC = () => (
  <div className="flex flex-col gap-4">
    <div className="h-[440px] rounded-[32px] shimmer flex flex-col items-center justify-center gap-3">
      <ProoflyBuddy variant={3} size={74} withArms anim="bob" />
      <span className="text-[13px] font-bold text-[var(--tx2)]">
        Loading transformation photos...
      </span>
    </div>
    <div className="h-4 w-full rounded-full shimmer" />
    <div className="flex gap-2">
      <div className="h-9 w-20 rounded-full shimmer" />
      <div className="h-9 w-20 rounded-full shimmer" />
      <div className="h-9 w-20 rounded-full shimmer" />
    </div>
  </div>
);

export const PosterGridSkeleton: React.FC = () => (
  <>
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="aspect-[16/10] rounded-[14px] shimmer" />
    ))}
  </>
);

export const PhotosGridSkeleton: React.FC = () => (
  <div className="mt-3.5 flex flex-col gap-3">
    <div className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-[20px] bg-[var(--card)]">
      <ProoflyBuddy variant={0} size={30} anim="bob" />
      <span className="text-[13.5px] font-bold text-[var(--tx2)]">
        Loading your photos...
      </span>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="aspect-square rounded-[22px] shimmer" />
      ))}
    </div>
  </div>
);
