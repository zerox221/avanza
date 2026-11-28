import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title?: string;
  itemName: string;
  itemType?: string;
  warningText?: string;
  isDeleting?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  title = 'Delete Confirmation',
  itemName,
  itemType = 'tracker',
  warningText = 'All progress photographs, daily proofs, and streak history will be permanently erased. This action cannot be undone.',
  isDeleting = false,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !isDeleting && onClose()}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-sm rounded-[24px] bg-[#16181D] border border-[#23262D] p-5 shadow-2xl shadow-black/80 z-10 flex flex-col gap-4 text-left"
        >
          {/* Header icon + close */}
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertTriangle size={20} />
            </div>
            <button
              onClick={onClose}
              disabled={isDeleting}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-[#1C1F26] flex items-center justify-center text-[#55606D] hover:text-[#EEF0F2] transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Content */}
          <div className="flex flex-col gap-1.5">
            <h3 className="font-sora font-bold text-lg text-[#EEF0F2] tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-[#8E99A8] leading-relaxed">
              Are you sure you want to delete <span className="font-semibold text-white font-mono">"{itemName}"</span>?
            </p>
            <div className="mt-1 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-[11px] text-red-300 leading-snug">
              {warningText}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 mt-2">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onClose}
              className="h-11 rounded-xl bg-[#23262D] text-[#EEF0F2] text-xs font-semibold hover:bg-[#2A2E37] active:scale-95 transition-all"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isDeleting}
              onClick={onConfirm}
              className="h-11 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30 active:scale-95 transition-all disabled:opacity-50"
            >
              {isDeleting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Trash2 size={14} />
                  <span>Delete Forever</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
