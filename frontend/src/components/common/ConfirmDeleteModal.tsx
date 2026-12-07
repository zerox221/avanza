import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, AlertTriangle, X, Loader2 } from 'lucide-react';
import { X_SOFT_SPRING } from './MotionPrimitives';

export interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  itemName?: string;
  itemType?: string;
  description?: string;
  warningText?: string;
  confirmText?: string;
  cancelText?: string;
  previewImage?: string;
  previewSubtitle?: string;
  isLoading?: boolean;
  isDeleting?: boolean;
  iconType?: 'trash' | 'warning';
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete Confirmation',
  itemName,
  description,
  warningText,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  previewImage,
  previewSubtitle,
  isLoading = false,
  isDeleting = false,
  iconType = 'trash',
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
  const loading = isLoading || isDeleting;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] h-[100dvh] w-screen flex items-center justify-center p-4 overflow-hidden overscroll-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 bg-[#1B1C18]/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 10 }}
            transition={X_SOFT_SPRING}
            className="relative w-full max-w-[400px] rounded-[28px] bg-[var(--bg)] border border-[var(--bd)] p-6 shadow-2xl flex flex-col gap-4 text-[var(--tx)] z-10 overflow-hidden"
          >
        {!loading && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cb"
            style={{ position: 'absolute', top: 14, right: 14, width: 34, height: 34 }}
          >
            <X size={16} />
          </button>
        )}

        <div className="flex items-start gap-3.5 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-[var(--er)]/15 flex items-center justify-center text-[var(--er)] shrink-0">
            {iconType === 'warning' ? (
              <AlertTriangle size={22} strokeWidth={2.2} />
            ) : (
              <Trash2 size={22} strokeWidth={2.2} />
            )}
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <h3 className="d text-[20px] text-[var(--tx)] leading-snug m-0">
              {title}
            </h3>
            {itemName && (
              <span className="text-xs font-bold text-[var(--tx)] truncate">
                "{itemName}"
              </span>
            )}
            <p className="text-[13px] text-[var(--tx2)] leading-relaxed m-0">
              {description ||
                (itemName
                  ? 'Are you sure you want to permanently delete this?'
                  : 'This action cannot be undone.')}
            </p>
          </div>
        </div>

        {previewImage && (
          <div className="relative w-full h-[150px] rounded-[20px] overflow-hidden bg-[var(--card)] mt-0.5">
            <img src={previewImage} alt="Delete preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            {previewSubtitle && (
              <div className="absolute bottom-2.5 left-3 text-xs font-semibold text-white">
                {previewSubtitle}
              </div>
            )}
          </div>
        )}

        {warningText && (
          <div className="p-3 rounded-[16px] bg-[var(--er)]/10 text-[12px] font-semibold text-[var(--er)] leading-snug">
            {warningText}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn2"
            style={{ height: 46, fontSize: 14 }}
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="btn"
            style={{ height: 46, fontSize: 14, background: 'var(--er)', color: '#fff' }}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={15} />
                <span>{confirmText}</span>
              </>
            )}
          </button>
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
