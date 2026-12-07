/**
 * Proofly - Shared X-style Framer Motion Primitives
 * Calibrated subtle springs, layoutId shared indicators, and crisp GPU-accelerated interactions.
 */

import React from 'react';
import { motion, AnimatePresence, type Transition, type HTMLMotionProps } from 'framer-motion';

export const X_SPRING: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 34,
  mass: 0.8,
};

export const X_SOFT_SPRING: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 30,
  mass: 0.85,
};

export const X_SHEET_SPRING: Transition = {
  type: 'tween',
  duration: 0.28,
  ease: [0.16, 1, 0.3, 1],
};

export const X_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const xListVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const xItemVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: X_SOFT_SPRING,
  },
};

interface XFeedCardProps extends HTMLMotionProps<'article'> {
  children: React.ReactNode;
  index?: number;
}

/**
 * Subtle timeline card reveal + crisp tactile press like X feed posts.
 */
export const XFeedCard: React.FC<XFeedCardProps> = ({
  children,
  index = 0,
  className = '',
  ...rest
}) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.24,
        delay: Math.min(index * 0.035, 0.16),
        ease: X_EASE,
      }}
      whileTap={{ scale: 0.988 }}
      className={className}
      {...rest}
    >
      {children}
    </motion.article>
  );
};

interface XToastProps {
  message: string | null;
  bottom?: number;
}

/**
 * Spring-animated floating status pill above the bottom dock.
 */
export const XToastPill: React.FC<XToastProps> = ({ message, bottom = 92 }) => {
  return (
    <AnimatePresence>
      {message && (
        <div
          className="fixed left-0 right-0 z-50 flex justify-center pointer-events-none px-4"
          style={{ bottom: `calc(${bottom}px + env(safe-area-inset-bottom, 0px))` }}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={X_SPRING}
            role="status"
            aria-live="polite"
            className="bg-[#1B1C18] text-[#F3F0DD] px-5 py-2.5 rounded-full text-[13.5px] font-bold shadow-xl border border-white/10"
          >
            {message}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface XSwitchProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel?: string;
}

/**
 * Smooth spring-thumb toggle switch.
 */
export const XSwitch: React.FC<XSwitchProps> = ({ checked, onChange, ariaLabel }) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className="relative w-[50px] h-[30px] rounded-full p-[3px] flex items-center border-0 transition-colors duration-200 cursor-pointer shrink-0"
      style={{
        background: checked ? 'var(--pr)' : 'var(--bd)',
        justifyContent: checked ? 'flex-end' : 'flex-start',
      }}
    >
      <motion.span
        layout
        transition={X_SPRING}
        className="w-[24px] h-[24px] rounded-full bg-white shadow-sm block"
      />
    </button>
  );
};
