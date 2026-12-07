/**
 * Proofly - Notifications Bottom Sheet
 * Portal-mounted to document.body with body scroll lock & X-spring sheet motion
 */

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X_SHEET_SPRING, X_SPRING, xListVariants, xItemVariants } from './MotionPrimitives';

interface NotificationsBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsBottomSheet: React.FC<NotificationsBottomSheetProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [isOpen]);

  if (typeof document === 'undefined') return null;

  const notifications = [
    {
      id: '1',
      t: 'Time for your daily proof. Take today’s photo.',
      w: 'Just now',
    },
    {
      id: '2',
      t: 'You reached a 12-day streak on your routine.',
      w: 'Today',
    },
    {
      id: '3',
      t: 'Eating Amla: two days in. Keep going.',
      w: 'Yesterday',
    },
  ];

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] h-[100dvh] w-screen flex items-end justify-center overflow-hidden overscroll-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1B1C18]/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={X_SHEET_SPRING}
            className="relative z-10 w-full max-w-[480px] bg-[var(--bg)] text-[var(--tx)] rounded-t-[36px] px-[18px] pt-5 shadow-2xl max-h-[82dvh] overflow-y-auto"
            style={{ paddingBottom: 'calc(26px + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="d text-[28px]">Notifications</div>
              <motion.button
                type="button"
                className="cb"
                aria-label="Close"
                whileTap={{ scale: 0.86 }}
                transition={X_SPRING}
                onClick={onClose}
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </motion.button>
            </div>

            <motion.div
              variants={xListVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-2.5 mt-3"
            >
              {notifications.map((n) => (
                <motion.div
                  key={n.id}
                  variants={xItemVariants}
                  whileTap={{ scale: 0.985 }}
                  className="bg-[var(--card)] rounded-[20px] px-4 py-3.5 text-[15px] leading-[1.4] font-medium"
                >
                  <div>{n.t}</div>
                  <div className="text-[12.5px] text-[var(--tx2)] mt-1">{n.w}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
