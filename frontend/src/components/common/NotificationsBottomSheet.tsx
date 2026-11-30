/**
 * Proofly Pro - Notifications Bottom Sheet
 * Section 1, 3, 5: Bell opens a bottom sheet over a dark scrim
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Flame, CheckCircle2, Clock, X } from 'lucide-react';

interface NotificationsBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsBottomSheet: React.FC<NotificationsBottomSheetProps> = ({
  isOpen,
  onClose,
}) => {
  const notifications = [
    {
      id: '1',
      title: 'Time for your daily proof.',
      subtitle: 'Snap a live photo to keep your streak going.',
      time: 'Just now',
      icon: Bell,
      iconColor: 'text-[var(--pr)]',
      bgTint: 'bg-[var(--tint)]',
    },
    {
      id: '2',
      title: 'You reached a 12-day streak!',
      subtitle: 'Great discipline. Your consistency is paying off.',
      time: 'Today',
      icon: Flame,
      iconColor: 'text-[var(--vt)]',
      bgTint: 'bg-[var(--vt)]/10',
    },
    {
      id: '3',
      title: 'Eating Amla: two days in.',
      subtitle: 'Verified capture recorded at 11:12 AM.',
      time: 'Yesterday',
      icon: CheckCircle2,
      iconColor: 'text-[var(--pr)]',
      bgTint: 'bg-[var(--tint)]',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-auto">
          {/* Dark Scrim rgba(0,0,0,0.55) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          {/* Bottom Sheet max-w-[480px] with radius 24 top corners */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative z-10 w-full max-w-[480px] bg-[var(--bg)] border-t border-[var(--bd)] rounded-t-[24px] p-5 pb-8 flex flex-col gap-4 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            {/* Grab Handle */}
            <div className="w-10 h-1 rounded-full bg-[var(--bd)] mx-auto mb-1 opacity-70" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-[var(--tx)]">Notifications</span>
                <span className="px-2 py-0.5 rounded-full bg-[var(--chip)] text-xs text-[var(--tx2)] font-medium">
                  {notifications.length}
                </span>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col divide-y divide-[var(--bd)]">
              {notifications.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.id} className="py-3.5 flex items-start gap-3.5 first:pt-1">
                    <div className={`w-9 h-9 rounded-full ${item.bgTint} flex items-center justify-center shrink-0 mt-0.5`}>
                      <Icon size={18} className={item.iconColor} />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--tx)] truncate">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-[var(--tx2)] shrink-0 font-medium">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--tx2)] mt-0.5 leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
