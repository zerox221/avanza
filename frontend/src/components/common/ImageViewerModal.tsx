/**
 * Proofly - Full-Screen Image Viewer Modal
 * Includes branded Buddy + shimmer image loading screen until photo finishes decoding
 */

import React from 'react';
import { X, Check, Trash2 } from 'lucide-react';
import { ProoflyImage } from './ProoflyLoading';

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
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1C18]/90 backdrop-blur-md p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fd relative w-full max-w-lg bg-[var(--bg)] text-[var(--tx)] rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-4 py-3.5 flex items-center justify-between bg-[var(--card)]">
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
              <button
                type="button"
                onClick={onDelete}
                title="Delete Photo"
                className="cb"
                style={{ width: 36, height: 36, background: 'var(--bg)', color: 'var(--er)' }}
              >
                <Trash2 size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close image"
              className="cb"
              style={{ width: 36, height: 36, background: 'var(--bg)' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Full Image with Loading Screen */}
        <div className="relative flex-1 bg-[#1B1C18] flex items-center justify-center overflow-hidden min-h-[320px] max-h-[65vh]">
          <ProoflyImage
            src={imageUrl}
            alt={title || 'Photograph'}
            showBuddyPlaceholder
            loadingLabel="Opening full photo..."
            loading="eager"
            wrapperClassName="w-full h-[360px] sm:h-[440px]"
            className="w-full h-full object-contain"
          />

          <div className="absolute bottom-3 right-3 z-10 px-3 py-1 rounded-full bg-[#4CBB5F] text-[#10200F] text-[12px] font-extrabold flex items-center gap-1 shadow-md">
            <Check size={13} strokeWidth={2.5} />
            <span>Verified proof</span>
          </div>
        </div>

        {/* Note footer */}
        {note && (
          <div className="p-4 bg-[var(--card)]">
            <p className="text-[14.5px] text-[var(--tx)] leading-relaxed m-0">
              {note}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
