import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

interface AuthBannerProps {
  onBack?: () => void;
}

export const AuthBanner: React.FC<AuthBannerProps> = ({ onBack }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/welcome');
    }
  };

  return (
    <div className="relative w-full h-[168px] rounded-b-[32px] overflow-hidden bg-[#2547E8] select-none shrink-0 shadow-lg shadow-[#2547E8]/15">
      {/* Background Illustrated Elements */}
      <svg
        viewBox="0 0 380 168"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Sun (Lime #C6F04A, r=22 at 316, 64) */}
        <g className="sun-animated">
          <circle cx="316" cy="64" r="22" fill="#C6F04A" />
        </g>

        {/* Mist Cloud */}
        <path
          d="M 120 44 Q 140 34, 160 44 Q 174 34, 194 44"
          stroke="#EEF0F2"
          strokeWidth="7"
          strokeLinecap="round"
          className="cloud1"
          strokeOpacity="0.9"
        />

        {/* Far Hill (Violet #5F31C4) */}
        <path
          d="M -10 148 C 60 120, 160 114, 260 134 C 320 146, 360 138, 400 146 L 400 178 L -10 178 Z"
          fill="#5F31C4"
        />

        {/* Near Hill / Ground (#1B1E26) */}
        <path
          d="M -10 152 C 50 140, 160 144, 270 152 C 330 156, 370 154, 400 160 L 400 180 L -10 180 Z"
          fill="#1B1E26"
        />

        {/* Small Lime Sprout echoing the journey */}
        <g className="stem s3">
          <path d="M 248 152 Q 246 136, 248 122" stroke="#C6F04A" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="242" cy="136" rx="7" ry="3.5" transform="rotate(-28 242 136)" fill="#C6F04A" />
          <ellipse cx="254" cy="134" rx="7" ry="3.5" transform="rotate(28 254 134)" fill="#C6F04A" />
          <circle cx="248" cy="122" r="3.5" fill="#C6F04A" />
        </g>
      </svg>

      {/* Back Button (40x40 circle, rgba(10,14,24,0.35) background, white chevron) */}
      <button
        onClick={handleBack}
        aria-label="Back"
        className="absolute top-[14px] left-[14px] w-10 h-10 rounded-full bg-[rgba(10,14,24,0.35)] backdrop-blur-md text-white flex items-center justify-center hover:bg-[rgba(10,14,24,0.55)] active:scale-95 transition-all z-10"
      >
        <ChevronLeft size={22} className="stroke-[2.5]" />
      </button>

      {/* Wordmark: "avanza." bottom-left of the banner, white Sora 22, Lime dot */}
      <div className="absolute bottom-4 left-5 z-10 flex items-center gap-1.5">
        <span className="font-sora font-bold text-[22px] tracking-[-0.02em] text-white">
          avanza<span className="text-[#C6F04A]">.</span>
        </span>
      </div>
    </div>
  );
};
