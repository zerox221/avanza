/**
 * Proofly Pro - Welcome Screen
 * Follows Page 6, 8 of Proofly Pro Specification
 */

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export const WelcomePage: React.FC = () => {
  // 11 cols x 8 rows glowing grid of 28px rounded squares with 6px gap
  // Opacity levels: 0.1 / 0.28 / 0.5 / 0.78 / 1 rising toward top-right
  const gridCells = useMemo(() => {
    const cols = 11;
    const rows = 8;
    const cells = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Diagonal index from bottom-left to top-right
        const diagonal = (cols - 1 - c) + (rows - 1 - r);
        const maxDiag = cols + rows - 2;
        const norm = 1 - diagonal / maxDiag; // 0 at bottom-left, 1 at top-right

        let opacity = 0.1;
        if (norm > 0.8) opacity = 1.0;
        else if (norm > 0.6) opacity = 0.78;
        else if (norm > 0.4) opacity = 0.5;
        else if (norm > 0.2) opacity = 0.28;

        const isTodayCell = r === 0 && c === cols - 1; // Top-right cell is today

        cells.push({
          row: r,
          col: c,
          opacity,
          isTodayCell,
          staggerIndex: (cols - c) + r,
        });
      }
    }
    return cells;
  }, []);

  return (
    <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
      <div className="app-container min-h-screen flex flex-col justify-between px-6 py-10 bg-[var(--bg)] text-[var(--tx)]">
        {/* Brand Wordmark */}
        <div className="pt-2">
          <span className="font-bold text-2xl tracking-tight text-[var(--tx)]">
            proofly<span className="text-[var(--pr)]">.</span>
          </span>
        </div>

        {/* Center: Glowing 11x8 Grid Art */}
        <div className="flex flex-col items-center justify-center my-auto py-6">
          <div
            className="grid grid-cols-11 gap-[6px] justify-center p-3 rounded-2xl bg-[var(--card)]/40 border border-[var(--bd)]/50"
            style={{ width: 'fit-content' }}
          >
            {gridCells.map((cell, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: cell.opacity,
                  scale: 1,
                }}
                transition={{
                  delay: cell.staggerIndex * 0.02,
                  duration: 0.35,
                  ease: 'easeOut',
                }}
                className={`w-[22px] h-[22px] sm:w-[26px] sm:h-[26px] rounded-[7px] transition-all ${
                  cell.isTodayCell
                    ? 'border-2 border-[var(--vt)] bg-[var(--pr)] shadow-[0_0_12px_var(--vt)] ring-1 ring-[var(--vt)] animate-pulse'
                    : 'bg-[var(--pr)]'
                }`}
                style={{
                  opacity: cell.opacity,
                }}
              />
            ))}
          </div>

          {/* Typography */}
          <div className="flex flex-col gap-2 mt-8 text-center max-w-[340px]">
            <h1 className="font-bold text-[34px] sm:text-[38px] leading-[1.08] tracking-[-0.04em] text-[var(--tx)]">
              Proof of every
              <br />
              small step.
            </h1>
            <p className="text-[15px] text-[var(--tx2)] font-normal mt-1">
              One photo a day. One streak.
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col gap-3 pb-4">
          <Link
            to="/signup"
            className="h-[50px] rounded-full bg-[var(--tx)] text-[var(--bg)] font-semibold text-[15px] flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all shadow-md"
          >
            Create account
          </Link>
          <Link
            to="/login"
            className="h-[50px] rounded-full border border-[var(--bd)] bg-transparent text-[var(--tx)] font-semibold text-[15px] flex items-center justify-center hover:bg-[var(--chip)] active:scale-[0.98] transition-all"
          >
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};
