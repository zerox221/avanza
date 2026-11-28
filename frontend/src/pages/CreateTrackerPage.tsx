import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import { api } from '../services/api';
import { X, Sparkles, Check, Calendar, Clock, Palette } from 'lucide-react';

export const CreateTrackerPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);
  const { refreshDashboard } = useDashboard();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('Personal growth');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'custom'>('daily');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [reminderTime, setReminderTime] = useState('20:00');
  const [coverColor, setCoverColor] = useState('#2547E8');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categories = [
    'Health',
    'Fitness',
    'Learning',
    'Coding',
    'Personal growth',
    'Lifestyle',
    'Custom',
  ];

  const frequencies = [
    { id: 'daily', label: 'Every day' },
    { id: 'weekdays', label: 'Selected weekdays' },
    { id: 'custom', label: 'Custom' },
  ];

  const colorPresets = [
    { name: 'Electric Blue', hex: '#2547E8' },
    { name: 'Acid Lime', hex: '#C6F04A' },
    { name: 'Deep Violet', hex: '#5F31C4' },
    { name: 'Sunset Crimson', hex: '#FF4757' },
    { name: 'Emerald', hex: '#2ED573' },
  ];

  // If in edit mode, load existing tracker details
  useEffect(() => {
    if (isEditMode && id) {
      api.getTrackerById(id).then((res) => {
        if (res.success && res.data) {
          const t = res.data;
          setName(t.name);
          setDescription(t.description || '');
          if (t.category) setCategory(t.category);
          if (t.coverColor) setCoverColor(t.coverColor);
          if (t.reminderTime) setReminderTime(t.reminderTime);
          if (t.startDateStr) setStartDate(t.startDateStr);
        }
      }).catch(console.error);
    }
  }, [isEditMode, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Tracker name must be at least 2 characters.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      if (isEditMode && id) {
        await api.updateTracker(id, {
          name: name.trim(),
          description: description.trim(),
          category: category as any,
          coverColor,
          reminderTime,
        });
        refreshDashboard(true);
        navigate(`/tracker/${id}`);
      } else {
        const res = await api.createTracker({
          name: name.trim(),
          description: description.trim(),
          category: category as any,
          coverColor,
          reminderTime,
        });
        const createdId = res.data?._id;
        refreshDashboard(true);
        navigate(createdId ? `/tracker/${createdId}` : '/progress');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save tracker.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--tx)] flex flex-col max-w-[480px] mx-auto relative">
      {/* Top Header with Sticky 40x40 Close Button */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 z-30 bg-[var(--bg)]/95 backdrop-blur-md border-b border-[var(--bd)]">
        <button
          onClick={() => navigate(-1)}
          aria-label="Close"
          className="w-10 h-10 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx)] hover:bg-[var(--bd)] transition-colors"
        >
          <X size={20} />
        </button>

        <h1 className="font-sora font-bold text-base text-[var(--tx)]">
          {isEditMode ? 'Edit tracker' : 'New progress'}
        </h1>

        <div className="w-10" />
      </header>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="px-5 py-6 flex flex-col gap-6 flex-1">
        {/* Name Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
            TRACKER NAME <span className="text-[var(--pr)]">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Eating Amla, Morning Run, Skincare"
            className="w-full h-[52px] px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-sm text-[var(--tx)] placeholder-[var(--tx2)]/60 focus:outline-none focus:border-[var(--pr)] shadow-sm"
          />
          {error && <span className="text-xs text-red-400 font-medium">{error}</span>}
        </div>

        {/* Description Field */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
            DESCRIPTION
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What visual change or progress are you documenting daily?"
            className="w-full p-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-sm text-[var(--tx)] placeholder-[var(--tx2)]/60 focus:outline-none focus:border-[var(--pr)] resize-none shadow-sm"
          />
        </div>

        {/* Category Chips */}
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
            CATEGORY
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isSelected = category.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-[var(--pr)] text-white shadow-sm'
                      : 'bg-[var(--card)] border border-[var(--bd)] text-[var(--tx2)] hover:text-[var(--tx)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Frequency Chips */}
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
            TRACKING FREQUENCY
          </label>
          <div className="grid grid-cols-3 gap-2">
            {frequencies.map((f) => {
              const isSelected = frequency === f.id;
              return (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => setFrequency(f.id as any)}
                  className={`h-11 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-[var(--pr)] text-white shadow-sm'
                      : 'bg-[var(--card)] border border-[var(--bd)] text-[var(--tx2)] hover:text-[var(--tx)]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reminder Time */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--tx2)]">
            DAILY REMINDER TIME
          </label>
          <div className="relative">
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-sm text-[var(--tx)] focus:outline-none focus:border-[var(--pr)]"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-auto pt-6">
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] rounded-xl bg-[var(--pr)] text-white font-bold text-sm shadow-lg shadow-[var(--pr)]/30 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="font-mono text-xs animate-pulse">Saving...</span>
            ) : isEditMode ? (
              'Save changes'
            ) : (
              'Start tracking'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
