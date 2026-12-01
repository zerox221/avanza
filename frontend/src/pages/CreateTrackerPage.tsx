/**
 * Proofly Pro - New / Edit Tracker Screen
 * Follows Page 2, 4, 7, 8 of Proofly Pro Specification
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image as ImageIcon, Search, Sparkles, Check } from 'lucide-react';
import { api } from '../services/api';
import { useDashboard } from '../context/DashboardContext';
import { searchUnsplashPhotos } from '../services/unsplash';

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
  const [coverImage, setCoverImage] = useState<string>('');
  const [startDate, setStartDate] = useState(
    new Intl.DateTimeFormat('en-CA').format(new Date())
  );
  const [frequency, setFrequency] = useState('Every day');

  // Unsplash Cover state
  const [unsplashCovers, setUnsplashCovers] = useState<string[]>([]);
  const [unsplashSearchQuery, setUnsplashSearchQuery] = useState('');
  const [isLoadingCovers, setIsLoadingCovers] = useState(false);
  const [isLiveUnsplash, setIsLiveUnsplash] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch covers from Unsplash API
  const fetchCovers = async (q: string) => {
    setIsLoadingCovers(true);
    try {
      const res = await searchUnsplashPhotos(q, 8);
      setUnsplashCovers(res.photos);
      setIsLiveUnsplash(res.isLiveUnsplash);
      if (!coverImage && res.photos.length > 0) {
        setCoverImage(res.photos[0]);
      }
    } catch (e) {
      console.warn('Failed to fetch covers:', e);
    } finally {
      setIsLoadingCovers(false);
    }
  };

  // Fetch initial covers based on category or name
  useEffect(() => {
    const q = unsplashSearchQuery.trim() || name.trim() || category;
    fetchCovers(q);
  }, [category]);

  // Load existing tracker details if editing
  useEffect(() => {
    if (isEdit && id) {
      api.getTrackerById(id).then((res) => {
        if (res.success && res.data) {
          setName(res.data.name || '');
          setDescription(res.data.description || '');
          setCategory(res.data.category || 'Health');
          if (res.data.coverImage) {
            setCoverImage(res.data.coverImage);
          }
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
          coverImage,
          startDate,
        });
        refreshDashboard(true);
        navigate(`/tracker/${id}`, { state: { toastMessage: 'Tracker updated' } });
      } else {
        const res = await api.createTracker({
          name: name.trim(),
          description: description.trim(),
          category: category as any,
          coverImage,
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
                  <motion.button
                    key={cat}
                    type="button"
                    whileTap={{ scale: 0.93 }}
                    onClick={() => setCategory(cat)}
                    className={`relative h-[34px] px-3.5 rounded-full text-xs font-semibold transition-colors border z-10 ${
                      isSelected
                        ? 'text-[var(--bg)] border-transparent'
                        : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="categoryChipPill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[var(--tx)] shadow-sm -z-10"
                      />
                    )}
                    {cat}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Cover Image from Unsplash */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[12.5px] font-medium text-[var(--tx2)] uppercase tracking-wider flex items-center gap-1.5">
                <ImageIcon size={14} /> COVER IMAGE
              </label>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[var(--tint)] text-[var(--pr)] font-semibold flex items-center gap-1">
                <Sparkles size={11} /> {isLiveUnsplash ? 'Unsplash Live' : 'Unsplash API'}
              </span>
            </div>

            {/* Selected Cover Banner Preview */}
            <AnimatePresence mode="wait">
              {coverImage && (
                <motion.div
                  key={coverImage}
                  initial={{ opacity: 0.5, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22 }}
                  className="relative w-full h-[120px] rounded-2xl overflow-hidden border border-[var(--bd)] bg-[var(--card)] shadow-sm group"
                >
                  <img
                    src={coverImage}
                    alt="Selected Cover"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs">
                    <span className="font-semibold drop-shadow truncate">
                      {name.trim() || category} • Banner Preview
                    </span>
                    <span className="text-[10px] bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md font-mono">
                      Selected
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Unsplash Search Input */}
            <div className="relative w-full">
              <input
                type="text"
                value={unsplashSearchQuery}
                onChange={(e) => setUnsplashSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (unsplashSearchQuery.trim()) fetchCovers(unsplashSearchQuery.trim());
                  }
                }}
                placeholder="Search covers on Unsplash... (e.g. running, journal, matcha)"
                className="w-full h-10 pl-3.5 pr-20 rounded-xl bg-[var(--card)] border border-[var(--bd)] text-xs text-[var(--tx)] placeholder:text-[var(--tx2)] focus:outline-none focus:border-[var(--pr)] transition-colors"
              />
              <button
                type="button"
                onClick={() => {
                  if (unsplashSearchQuery.trim()) fetchCovers(unsplashSearchQuery.trim());
                }}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-3 rounded-lg bg-[var(--chip)] hover:bg-[var(--bd)] text-[11px] font-semibold text-[var(--tx)] flex items-center gap-1 transition-colors"
              >
                <Search size={11} /> Find
              </button>
            </div>

            {/* Unsplash Photo Suggestions Grid */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {isLoadingCovers ? (
                <div className="col-span-4 py-6 text-center text-xs text-[var(--tx2)] flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-[var(--pr)] border-t-transparent rounded-full animate-spin" />
                  Loading Unsplash covers...
                </div>
              ) : (
                unsplashCovers.map((imgUrl, i) => {
                  const isPicked = coverImage === imgUrl;
                  return (
                    <motion.button
                      key={i}
                      type="button"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: Math.min(i * 0.03, 0.2), type: 'spring', stiffness: 360, damping: 24 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => setCoverImage(imgUrl)}
                      className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-colors group ${
                        isPicked
                          ? 'border-[var(--pr)] ring-2 ring-[var(--pr)]/30 scale-[1.02]'
                          : 'border-[var(--bd)] hover:border-[var(--tx2)] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt="Cover option"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <AnimatePresence>
                        {isPicked && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                            className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--pr)] text-[var(--on)] flex items-center justify-center shadow-md"
                          >
                            <Check size={10} strokeWidth={3} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })
              )}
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
                  <motion.button
                    key={freq}
                    type="button"
                    whileTap={{ scale: 0.93 }}
                    onClick={() => setFrequency(freq)}
                    className={`relative h-[34px] px-3.5 rounded-full text-xs font-semibold transition-colors border z-10 ${
                      isSelected
                        ? 'text-[var(--bg)] border-transparent'
                        : 'bg-[var(--card)] text-[var(--tx2)] border-[var(--bd)] hover:text-[var(--tx)]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="frequencyChipPill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[var(--tx)] shadow-sm -z-10"
                      />
                    )}
                    {freq}
                  </motion.button>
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
  );
};
