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
        <img
          src="/pwa-192x192.png"
          alt="Proofly"
          className={`${symbolSizes[size]} rounded-xl object-contain shadow-sm shrink-0`}
        />
      )}
      <span className={`${textSizes[size]} font-sora font-bold text-[var(--tx)] flex items-baseline leading-none`}>
        proofly<span className="text-[var(--pr)]">.</span>
      </span>
    </div>
  );
};
