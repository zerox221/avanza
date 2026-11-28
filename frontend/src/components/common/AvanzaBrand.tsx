import React from 'react';

interface AvanzaBrandProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showSymbol?: boolean;
}

export const AvanzaBrand: React.FC<AvanzaBrandProps> = ({
  className = '',
  size = 'md',
  showSymbol = true,
}) => {
  const symbolSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <div className={`flex items-center gap-2 font-heading font-extrabold tracking-tight ${className}`}>
      {showSymbol && (
        <svg
          viewBox="0 0 48 48"
          className={`${symbolSizes[size]} shrink-0`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#17191E" stroke="#2547E8" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="14" stroke="#2547E8" strokeWidth="2.5" strokeDasharray="70 20" strokeLinecap="round" />
          <path d="M24 13L15 31H20L22 27H26L28 31H33L24 13Z" fill="#2547E8" />
          <polygon points="24,19 22.5,23 25.5,23" fill="#101114" />
          <circle cx="24" cy="24" r="3" fill="#C6F04A" />
        </svg>
      )}
      <span className={`${textSizes[size]} font-sora font-bold text-[var(--tx)] flex items-baseline leading-none`}>
        avanza<span className="text-[var(--pr)]">.</span>
      </span>
    </div>
  );
};
