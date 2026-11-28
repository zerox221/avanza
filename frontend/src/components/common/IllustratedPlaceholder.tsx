import React from 'react';

interface IllustratedPlaceholderProps {
  paletteIndex?: number;
  className?: string;
}

const PALETTES = [
  { sky: '#2547E8', sun: '#C6F04A', farHill: '#5F31C4', nearHill: '#101114' },
  { sky: '#5F31C4', sun: '#EEF0F2', farHill: '#2547E8', nearHill: '#101114' },
  { sky: '#C6F04A', sun: '#EEF0F2', farHill: '#7D92F2', nearHill: '#2547E8' },
  { sky: '#EEF0F2', sun: '#2547E8', farHill: '#B9C6F8', nearHill: '#55606D' },
  { sky: '#101114', sun: '#C6F04A', farHill: '#2547E8', nearHill: '#5F31C4' },
];

export const IllustratedPlaceholder: React.FC<IllustratedPlaceholderProps> = ({
  paletteIndex = 0,
  className = 'w-full h-full',
}) => {
  const p = PALETTES[Math.abs(paletteIndex) % PALETTES.length];

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sky */}
      <rect width="100%" height="100%" fill={p.sky} />

      {/* Sun Circle (72%, 26%) */}
      <circle cx="288" cy="78" r="32" fill={p.sun} />

      {/* Far Hill */}
      <path
        d="M-50 300 Q120 170 300 230 Q370 250 450 300 Z"
        fill={p.farHill}
      />

      {/* Near Hill */}
      <path
        d="M-20 300 Q180 190 420 300 Z"
        fill={p.nearHill}
      />
    </svg>
  );
};
