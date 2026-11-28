/**
 * Avanza Visual Progress Tracking SaaS - Edit Tracker Modal
 */

import React, { useState } from 'react';
import { X, Trash2, Pause, Play, Archive, Check } from 'lucide-react';
import { Tracker, TrackerCategory, TrackerStatus } from '../../types';
import { api } from '../../services/api';
import { useDashboard } from '../../context/DashboardContext';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

interface EditTrackerModalProps {
  tracker: Tracker;
  isOpen: boolean;
  onClose: () => void;
  onTrackerUpdated: () => void;
  onTrackerDeleted: () => void;
}

export const EditTrackerModal: React.FC<EditTrackerModalProps> = ({
  tracker,
  isOpen,
  onClose,
  onTrackerUpdated,
  onTrackerDeleted,
}) => {
  const { deleteTracker } = useDashboard();
  const [name, setName] = useState(tracker.name);
  const [description, setDescription] = useState(tracker.description || '');
  const [category, setCategory] = useState<TrackerCategory>(tracker.category);
  const [status, setStatus] = useState<TrackerStatus>(tracker.status);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  if (!isOpen) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await api.updateTracker(tracker._id, {
        name: name.trim(),
        description: description.trim(),
        category,
      });

      if (status !== tracker.status) {
        await api.updateTrackerStatus(tracker._id, status);
      }

      onTrackerUpdated();
      onClose();
    } catch (err: any) {
      console.error('Failed to update tracker:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteTracker(tracker._id);
      setIsConfirmOpen(false);
      onTrackerDeleted();
      onClose();
    } catch (err: any) {
      console.error('Failed to delete tracker:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#16181D] border border-[#23262D] rounded-2xl overflow-hidden shadow-2xl flex flex-col my-auto">
        <div className="px-5 py-4 border-b border-[#23262D] flex items-center justify-between bg-[#101114]">
          <h3 className="font-heading font-bold text-base text-[#EEF0F2]">
            Edit Tracker Settings
          </h3>
          <button onClick={onClose} className="p-1 text-[#55606D] hover:text-[#EEF0F2]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleUpdate} className="p-5 flex flex-col gap-4">
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Tracker Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3.5 py-2.5 text-xs text-[#EEF0F2] focus:outline-none focus:border-[#2547E8]"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3.5 py-2 text-xs text-[#EEF0F2] focus:outline-none focus:border-[#2547E8]"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'active', label: 'Active', icon: Play },
                { id: 'paused', label: 'Paused', icon: Pause },
                { id: 'archived', label: 'Archived', icon: Archive },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStatus(s.id as TrackerStatus)}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      status === s.id
                        ? 'bg-[#1D2027] border-[#2547E8] text-[#EEF0F2]'
                        : 'bg-[#101114] border-[#23262D] text-[#8E99A8] hover:text-[#EEF0F2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#23262D] flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsConfirmOpen(true)}
              disabled={isDeleting}
              className="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Tracker</span>
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs text-[#8E99A8] hover:text-[#EEF0F2] bg-[#101114]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-5 py-2 rounded-xl text-xs font-bold transition-all"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Styled Delete Confirmation Alert */}
      <ConfirmDeleteModal
        isOpen={isConfirmOpen}
        title="Delete Progress Tracker"
        itemName={tracker.name}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => !isDeleting && setIsConfirmOpen(false)}
      />
    </div>
  );
};
