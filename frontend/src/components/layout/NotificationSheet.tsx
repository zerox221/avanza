import React from 'react';
import { X, Bell, Sparkles, CheckCircle2 } from 'lucide-react';

interface NotificationSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationSheet: React.FC<NotificationSheetProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-[600px] bg-[var(--card)] border-t border-[var(--bd)] rounded-t-[32px] p-6 shadow-2xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto animate-slide-up"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[var(--bd)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[var(--tint)] flex items-center justify-center text-[var(--pt)]">
              <Bell size={18} strokeWidth={2} />
            </div>
            <h3 className="font-sora font-bold text-lg text-[var(--tx)]">Notifications</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-3 py-2">
          <div className="p-4 rounded-2xl bg-[var(--chip)]/60 border border-[var(--bd)] flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--pr)]/15 text-[var(--pt)] flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles size={18} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-[var(--tx)]">Welcome to Avanza</span>
              <p className="text-xs text-[var(--tx2)] leading-relaxed">
                Capture one photo every day to build visible proof of your progress.
              </p>
              <span className="text-[10px] text-[var(--tx2)] font-mono mt-1">Today</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--chip)]/30 border border-[var(--bd)] flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C6F04A]/15 text-[#C6F04A] flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 size={18} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-[var(--tx)]">Daily Reminder Ready</span>
              <p className="text-xs text-[var(--tx2)] leading-relaxed">
                Stay consistent! Tap the camera button whenever you are ready for today's proof.
              </p>
              <span className="text-[10px] text-[var(--tx2)] font-mono mt-1">Active</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full h-12 rounded-xl bg-[var(--chip)] text-[var(--tx)] font-medium text-sm hover:bg-[var(--bd)] transition-colors mt-2"
        >
          Close
        </button>
      </div>
    </div>
  );
};
