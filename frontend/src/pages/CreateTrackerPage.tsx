/**
 * Proofly Pro - New / Edit Tracker Screen
 * Follows Page 2, 4, 7, 8 of Proofly Pro Specification
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { api } from '../services/api';
import { useDashboard } from '../context/DashboardContext';

const CATEGORIES = ['Health', 'Fitness', 'Learning', 'Coding', 'Growth', 'Custom'];
const FREQUENCIES = ['Every day', 'Weekdays', 'Custom'];

export const CreateTrackerPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { refreshDashboard } = useDashboard();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Health');
  const [startDate, setStartDate] = useState(
    new Intl.DateTimeFormat('en-CA').format(new Date())
  );
  const [frequency, setFrequency] = useState('Every day');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing tracker details if editing
  useEffect(() => {
    if (isEdit && id) {
      api.getTrackerById(id).then((res) => {
        if (res.success && res.data) {
          setName(res.data.name || '');
          setDescription(res.data.description || '');
          setCategory(res.data.category || 'Health');
          if (res.data.startDate) {
            setStartDate(new Date(res.data.startDate).toISOString().split('T')[0]);
          }
        }
      });
    }
  }, [isEdit, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setError('Please provide a tracker name (at least 2 characters).');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      if (isEdit && id) {
        await api.updateTracker(id, {
          name: name.trim(),
          description: description.trim(),
          category: category as any,
          startDate,
        });
        refreshDashboard(true);
        navigate(`/tracker/${id}`, { state: { toastMessage: 'Tracker updated' } });
      } else {
        const res = await api.createTracker({
          name: name.trim(),
          description: description.trim(),
          category: category as any,
          startDate,
          targetDays: 30,
        });
        refreshDashboard(true);
        const newId = res?.data?._id;
        navigate(newId ? `/tracker/${newId}` : '/trackers', {
          state: { toastMessage: 'Tracker created!' },
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save tracker.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="proofly-shell min-h-screen flex items-center justify-center p-0">
      <div className="app-container min-h-screen flex flex-col bg-[var(--bg)] text-[var(--tx)]">
        {/* Header with Close (X), Title and Accent Create/Save Pill Button */}
        <header className="sticky top-0 z-20 h-14 bg-[var(--navbg)] backdrop-blur-xl border-b border-[var(--bd)] px-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            aria-label="Close"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] hover:bg-[var(--chip)] transition-colors -ml-1"
          >
            <X size={18} />
          </button>

          <span className="font-bold text-sm text-[var(--tx)]">
            {isEdit ? 'Edit tracker' : 'New tracker'}
          </span>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="h-8 px-4 rounded-full bg-[var(--pr)] text-[var(--on)] text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-sm disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Save' : 'Create'}
          </button>
        </header>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-5">
          {/* Tracker Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
              TRACKER NAME
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g. Eating Amla"
              className="w-full h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-base placeholder:text-[var(--tx2)]/60 focus:outline-none focus:border-[var(--pr)] transition-colors"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
              DESCRIPTION
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you documenting daily? (optional)"
              rows={3}
              className="w-full p-3.5 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-sm placeholder:text-[var(--tx2)]/60 focus:outline-none focus:border-[var(--pr)] transition-colors resize-none"
            />
          </div>

          {/* Category Chips */}
          <div className="flex flex-col gap-2">
            <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
              CATEGORY
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-[34px] px-3.5 rounded-full text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'bg-[var(--tx)] text-[var(--bg)] border-transparent shadow-sm'
                        : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
              START DATE
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-[var(--tx)] text-sm focus:outline-none focus:border-[var(--pr)] transition-colors"
            />
          </div>

          {/* Frequency Chips */}
          <div className="flex flex-col gap-2">
            <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider">
              FREQUENCY
            </label>
            <div className="flex flex-wrap gap-2">
              {FREQUENCIES.map((freq) => {
                const isSelected = frequency === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setFrequency(freq)}
                    className={`h-[34px] px-3.5 rounded-full text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'bg-[var(--tx)] text-[var(--bg)] border-transparent shadow-sm'
                        : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
                    }`}
                  >
                    {freq}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-xs font-medium text-[var(--er)] animate-error-shake">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
