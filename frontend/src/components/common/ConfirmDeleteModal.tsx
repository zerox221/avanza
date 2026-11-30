import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, AlertTriangle, X, Loader2 } from 'lucide-react';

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
  const loading = isLoading || isDeleting;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Animated Backdrop Blur */}
          <motion.div
            key="delete-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Animated Modal Card */}
          <motion.div
            key="delete-card"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 14 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative w-full max-w-[400px] rounded-[24px] bg-[var(--card)] border border-[var(--bd)] p-6 shadow-2xl flex flex-col gap-4 text-[var(--tx)] z-10 overflow-hidden"
          >
            {/* Top Close Button */}
            {!loading && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--chip)] text-[var(--tx2)] hover:text-[var(--tx)] flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
            )}

            {/* Header: Icon + Title & Description */}
            <div className="flex items-start gap-3.5 pr-6">
              <div className="w-11 h-11 rounded-2xl bg-[var(--er)]/15 border border-[var(--er)]/25 flex items-center justify-center text-[var(--er)] shrink-0 shadow-sm shadow-[var(--er)]/10">
                {iconType === 'warning' ? (
                  <AlertTriangle size={22} strokeWidth={2.2} />
                ) : (
                  <Trash2 size={22} strokeWidth={2.2} />
                )}
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <h3 className="font-bold text-[17px] text-[var(--tx)] leading-snug">
                  {title}
                </h3>
                {itemName && (
                  <span className="text-xs font-semibold text-[var(--tx)] truncate font-mono">
                    "{itemName}"
                  </span>
                )}
                <p className="text-xs text-[var(--tx2)] leading-relaxed">
                  {description || (itemName ? `Are you sure you want to permanently delete this?` : 'This action cannot be undone.')}
                </p>
              </div>
            </div>

            {/* Optional Thumbnail Preview */}
            {previewImage && (
              <div className="relative w-full h-[150px] rounded-2xl overflow-hidden bg-[var(--bg)] border border-[var(--bd)] mt-0.5 group">
                <img
                  src={previewImage}
                  alt="Delete preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                {previewSubtitle && (
                  <div className="absolute bottom-2.5 left-3 text-xs font-mono font-medium text-white/90">
                    {previewSubtitle}
                  </div>
                )}
              </div>
            )}

            {/* Warning Callout Box */}
            {warningText && (
              <div className="p-3 rounded-xl bg-[var(--er)]/10 border border-[var(--er)]/20 text-[11px] text-[var(--er)] leading-snug">
                {warningText}
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="h-11 rounded-full bg-[var(--chip)] text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bd)] active:scale-95 transition-all disabled:opacity-50"
              >
                {cancelText}
              </button>

              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className="h-11 rounded-full bg-[var(--er)] text-white text-xs font-bold hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md shadow-[var(--er)]/20 disabled:opacity-60"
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
    </AnimatePresence>
  );
};
