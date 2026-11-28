/**
 * Avanza Visual Progress Tracking SaaS - Photo Detail Modal
 * Full inspection viewer displaying the photograph, verified server timestamp,
 * day number, and editable personal reflection note.
 */

import React, { useState } from 'react';
import { X, Calendar, Clock, Edit3, Check, ShieldCheck, Tag, Trash2 } from 'lucide-react';
import { Photo } from '../../types';
import { api, getImageUrl } from '../../services/api';

interface PhotoDetailModalProps {
  photo: Photo | null;
  trackerId?: string;
  isOpen?: boolean;
  onClose: () => void;
  onNoteUpdated?: (photoId?: string, newNote?: string) => void;
  onDeletePhoto?: (photoId: string) => void;
}

export const PhotoDetailModal: React.FC<PhotoDetailModalProps> = ({
  photo,
  trackerId,
  isOpen = true,
  onClose,
  onNoteUpdated,
  onDeletePhoto,
}) => {
  if (!isOpen || !photo) return null;
  const effectiveTrackerId = trackerId || photo.trackerId;

  const [isEditingNote, setIsEditingNote] = useState<boolean>(false);
  const [noteText, setNoteText] = useState<string>(photo.note || '');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const handleSaveNote = async () => {
    setIsSaving(true);
    try {
      if (effectiveTrackerId) {
        await api.updatePhotoNote(effectiveTrackerId, photo._id, noteText);
      }
      photo.note = noteText;
      if (onNoteUpdated) onNoteUpdated(photo._id, noteText);
      setIsEditingNote(false);
    } catch (err: any) {
      alert(err.message || 'Failed to update note.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4">
      <div className="relative w-full max-w-2xl bg-[#16181D] border border-[#23262D] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#23262D] flex items-center justify-between bg-[#101114]">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#C6F04A] text-black">
              DAY {photo.dayNumber}
            </span>
            <span className="text-xs font-semibold text-[#EEF0F2]">
              {photo.captureDateStr}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {onDeletePhoto && (
              <button
                onClick={() => {
                  if (window.confirm(`Delete photo for Day ${photo.dayNumber} permanently? It will also be deleted from Cloudinary.`)) {
                    onDeletePhoto(photo._id);
                    onClose();
                  }
                }}
                title="Delete Photo"
                className="p-1.5 text-[#55606D] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 text-[#55606D] hover:text-[#EEF0F2] rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image Display */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[420px] overflow-hidden">
          <img
            src={getImageUrl(photo.imageUrl)}
            alt={`Progress Day ${photo.dayNumber}`}
            className="w-full h-full object-contain max-h-[500px]"
          />

          {/* Verification Badge */}
          <div className="absolute bottom-3 right-3 bg-[#101114]/85 border border-[#23262D] backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-mono text-[#C6F04A] flex items-center gap-1.5 shadow-md">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Server Timestamp Verified</span>
          </div>
        </div>

        {/* Footer & Meta Info */}
        <div className="p-4 bg-[#101114] border-t border-[#23262D] flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between text-xs text-[#8E99A8] gap-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#2547E8]" />
                <span>{photo.captureDateStr}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#2547E8]" />
                <span>{photo.captureTimeStr}</span>
              </div>
            </div>

            <span className="text-[10px] text-[#55606D] font-mono">
              Original photo & timestamp immutable
            </span>
          </div>

          {/* Note Section */}
          <div className="pt-2 border-t border-[#23262D]/60">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider">
                Personal Reflection
              </span>
              {!isEditingNote && (
                <button
                  onClick={() => setIsEditingNote(true)}
                  className="flex items-center gap-1 text-[11px] text-[#2547E8] hover:text-[#5F31C4] font-medium transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Note</span>
                </button>
              )}
            </div>

            {isEditingNote ? (
              <div className="flex flex-col gap-2">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={2}
                  maxLength={400}
                  placeholder="Record your thoughts or progress observations..."
                  className="w-full bg-[#16181D] border border-[#23262D] rounded-lg p-2.5 text-xs text-[#EEF0F2] placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setIsEditingNote(false)}
                    className="px-3 py-1 rounded-lg text-xs text-[#8E99A8] hover:text-[#EEF0F2] bg-[#16181D]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveNote}
                    disabled={isSaving}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-[#2547E8] text-white hover:bg-[#1f3bc9]"
                  >
                    <Check className="w-3 h-3" />
                    <span>Save Note</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#EEF0F2] bg-[#16181D] p-3 rounded-xl border border-[#23262D] italic">
                {photo.note ? `"${photo.note}"` : 'No personal note written for this photograph.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
