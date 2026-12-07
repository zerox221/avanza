/**
 * Proofly - Full-Screen Image Viewer Modal
 * Portal-mounted to document.body with body scroll lock so it ALWAYS opens centered in the viewport.
 */

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Trash2 } from 'lucide-react';
import { ProoflyImage } from './ProoflyLoading';
import { X_SPRING, X_SOFT_SPRING } from './MotionPrimitives';

interface ImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  title?: string;
  subtitle?: string;
  note?: string;
  onDelete?: () => void;
}

export const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  title,
  subtitle,
  note,
  onDelete,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="image-viewer-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] h-[100dvh] w-screen flex items-center justify-center bg-[#1B1C18]/90 backdrop-blur-md p-4 overflow-hidden overscroll-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 10 }}
            transition={X_SOFT_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[440px] bg-[var(--bg)] text-[var(--tx)] rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[88dvh]"
          >
        {/* Header */}
        <div className="px-4 py-3.5 flex items-center justify-between bg-[var(--card)] shrink-0">
          <div className="flex flex-col min-w-0">
            {title && (
              <span className="d text-[18px] truncate">
                {title}
              </span>
            )}
            {subtitle && (
              <span className="text-xs text-[var(--tx2)] truncate">
                {subtitle}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {onDelete && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                transition={X_SPRING}
                onClick={onDelete}
                title="Delete Photo"
                className="cb"
                style={{ width: 36, height: 36, background: 'var(--bg)', color: 'var(--er)' }}
              >
                <Trash2 size={16} />
              </motion.button>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.86 }}
              transition={X_SPRING}
              onClick={onClose}
              aria-label="Close image"
              className="cb"
              style={{ width: 36, height: 36, background: 'var(--bg)' }}
            >
              <X size={18} />
            </motion.button>
          </div>
        </div>

        {/* Full Image with Loading Screen */}
        <div className="relative bg-[#1B1C18] flex items-center justify-center overflow-hidden">
          <ProoflyImage
            src={imageUrl}
            alt={title || 'Photograph'}
            showBuddyPlaceholder
            loadingLabel="Opening full photo..."
            loading="eager"
            wrapperClassName="w-full h-[52dvh] max-h-[460px] min-h-[260px]"
            className="w-full h-full object-contain"
          />

          <div className="absolute bottom-3 right-3 z-10 px-3 py-1 rounded-full bg-[#4CBB5F] text-[#10200F] text-[12px] font-extrabold flex items-center gap-1 shadow-md">
            <Check size={13} strokeWidth={2.5} />
            <span>Verified proof</span>
          </div>
        </div>

        {/* Note footer */}
        {note && (
          <div className="p-4 bg-[var(--card)] shrink-0">
            <p className="text-[14.5px] text-[var(--tx)] leading-relaxed m-0">
              {note}
            </p>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
