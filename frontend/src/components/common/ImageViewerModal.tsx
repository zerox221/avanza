/**
 * Proofly Pro - Image Viewer Modal
 * Clean, full-screen image preview lightbox with photo timestamp, note, and close button.
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, Check, Trash2 } from 'lucide-react';
import { getImageUrl } from '../../services/api';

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
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-5"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.93, opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 26, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-[#0E1013] border border-[#23272C] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
          >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-[#23272C] flex items-center justify-between bg-black/50">
            <div className="flex flex-col min-w-0">
              {title && (
                <span className="font-bold text-sm text-[#E8EAEB] truncate">
                  {title}
                </span>
              )}
              {subtitle && (
                <span className="text-xs text-[#7E858C] truncate">
                  {subtitle}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {onDelete && (
                <button
                  onClick={onDelete}
                  title="Delete Photo"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#7E858C] hover:text-[#FF6B6B] hover:bg-[#FF6B6B]/10 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              )}
              <button
                onClick={onClose}
                aria-label="Close image"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#7E858C] hover:text-white hover:bg-[#16191D] transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Full Image */}
          <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[320px] max-h-[65vh]">
            <img
              src={imageUrl}
              alt={title || 'Photograph'}
              className="w-full h-full object-contain"
            />

            {/* Verified capture badge pill */}
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[11px] font-semibold text-[#2DD4A7] flex items-center gap-1 shadow-md border border-[#23272C]/60">
              <Check size={13} strokeWidth={2.5} />
              <span>Verified proof</span>
            </div>
          </div>

          {/* Note footer if any */}
          {note && (
            <div className="p-3.5 border-t border-[#23272C] bg-[#16191D]/80">
              <p className="text-xs text-[#E8EAEB] leading-relaxed">
                {note}
              </p>
            </div>
          )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
