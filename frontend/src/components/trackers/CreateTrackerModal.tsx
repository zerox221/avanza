/**
 * Avanza Visual Progress Tracking SaaS - Create Tracker Modal
 */

import React, { useState } from 'react';
import { X, Sparkles, Check, Camera, Calendar, Clock, Palette } from 'lucide-react';
import { TrackerCategory } from '../../types';
import { api } from '../../services/api';

interface CreateTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrackerCreated: () => void;
}

export const CreateTrackerModal: React.FC<CreateTrackerModalProps> = ({
  isOpen,
  onClose,
  onTrackerCreated,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TrackerCategory>('Personal Growth');
  const [targetDays, setTargetDays] = useState<string>('30');
  const [coverColor, setCoverColor] = useState<string>('#2547E8');
  const [reminderTime, setReminderTime] = useState<string>('20:00');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const categories: TrackerCategory[] = [
    'Fitness & Body',
    'Skin & Hair',
    'Plant & Botany',
    'Learning Skills',
    'Reading',
    'Creative & Art',
    'Running & Athletics',
    'Personal Growth',
    'Custom',
  ];

  const colorPresets = [
    { name: 'Electric Blue', hex: '#2547E8' },
    { name: 'Acid Lime', hex: '#C6F04A' },
    { name: 'Deep Violet', hex: '#5F31C4' },
    { name: 'Sunset Crimson', hex: '#FF4757' },
    { name: 'Emerald', hex: '#2ED573' },
    { name: 'Amber Gold', hex: '#FFA502' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await api.createTracker({
        name: name.trim(),
        description: description.trim(),
        category,
        targetDays: targetDays === 'ongoing' ? null : parseInt(targetDays, 10),
        coverColor,
        reminderTime,
      });

      setName('');
      setDescription('');
      onTrackerCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create tracker.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#16181D] border border-[#23262D] rounded-2xl overflow-hidden shadow-2xl flex flex-col my-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#23262D] flex items-center justify-between bg-[#101114]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#2547E8]/10 border border-[#2547E8]/20 flex items-center justify-center text-[#2547E8]">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-[#EEF0F2]">
                Create Visual Tracker
              </h3>
              <p className="text-[11px] text-[#8E99A8]">
                One day. One photo. Visible proof of progress.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-[#55606D] hover:text-[#EEF0F2] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Tracker Name */}
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Tracker Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amla Hair Growth Journey, 90-Day Transformation"
              maxLength={70}
              className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3.5 py-2.5 text-xs text-[#EEF0F2] placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Purpose & Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you aiming to transform or achieve with daily proof?"
              rows={2}
              maxLength={200}
              className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3.5 py-2 text-xs text-[#EEF0F2] placeholder-[#55606D] focus:outline-none focus:border-[#2547E8]"
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
              Journey Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TrackerCategory)}
              className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3 py-2.5 text-xs text-[#EEF0F2] focus:outline-none focus:border-[#2547E8]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Duration & Reminder */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                Target Milestone
              </label>
              <select
                value={targetDays}
                onChange={(e) => setTargetDays(e.target.value)}
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3 py-2.5 text-xs text-[#EEF0F2] focus:outline-none focus:border-[#2547E8]"
              >
                <option value="30">30 Days</option>
                <option value="60">60 Days</option>
                <option value="90">90 Days</option>
                <option value="180">180 Days (Half Year)</option>
                <option value="365">365 Days (Full Year)</option>
                <option value="ongoing">Ongoing (No Limit)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-1">
                Daily Reminder
              </label>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full bg-[#101114] border border-[#23262D] rounded-xl px-3 py-2 text-xs text-[#EEF0F2] focus:outline-none focus:border-[#2547E8]"
              />
            </div>
          </div>

          {/* Color Accent Picker */}
          <div>
            <label className="text-[11px] font-semibold text-[#8E99A8] uppercase tracking-wider block mb-2">
              Color Accent
            </label>
            <div className="flex items-center gap-2">
              {colorPresets.map((clr) => (
                <button
                  key={clr.hex}
                  type="button"
                  onClick={() => setCoverColor(clr.hex)}
                  className={`w-7 h-7 rounded-full transition-transform flex items-center justify-center ${
                    coverColor === clr.hex ? 'scale-110 ring-2 ring-white' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: clr.hex }}
                  title={clr.name}
                >
                  {coverColor === clr.hex && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Submit CTA */}
          <div className="pt-3 border-t border-[#23262D] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#8E99A8] hover:text-[#EEF0F2] bg-[#101114] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="flex items-center gap-1.5 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-5 py-2.5 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-[#2547E8]/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Start Tracker'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
