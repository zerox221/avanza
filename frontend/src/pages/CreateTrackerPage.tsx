/**
 * Proofly - Create / Edit Tracker Screen
 * Exact match to Proofly.dc.html Create screen + Unsplash Cover Poster picker
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useDashboard } from '../context/DashboardContext';
import { searchUnsplashPhotos } from '../services/unsplash';
import { ProoflyBuddy } from '../components/common/ProoflyBuddy';

const CATEGORIES = ['Health', 'Fitness', 'Learning', 'Coding', 'Personal growth', 'Lifestyle', 'Custom'];
const FREQUENCIES = ['Every day', 'Selected weekdays', 'Custom'];

export const CreateTrackerPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { refreshDashboard, trackers } = useDashboard();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [buddy, setBuddy] = useState<number>(0);
  const [category, setCategory] = useState('Health');
  const [coverImage, setCoverImage] = useState<string>('');
  const [startDate, setStartDate] = useState(new Intl.DateTimeFormat('en-CA').format(new Date()));
  const [reminderTime, setReminderTime] = useState('08:00');
  const [frequency, setFrequency] = useState('Every day');

  // Unsplash cover options
  const [unsplashCovers, setUnsplashCovers] = useState<string[]>([]);
  const [unsplashSearchQuery, setUnsplashSearchQuery] = useState('');
  const [isLoadingCovers, setIsLoadingCovers] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCovers = async (q: string) => {
    setIsLoadingCovers(true);
    try {
      const res = await searchUnsplashPhotos(q, 8);
      setUnsplashCovers(res.photos);
      if (!coverImage && res.photos.length > 0) {
        setCoverImage(res.photos[0]);
      }
    } catch (e) {
      console.warn('Failed to fetch covers:', e);
    } finally {
      setIsLoadingCovers(false);
    }
  };

  useEffect(() => {
    const q = unsplashSearchQuery.trim() || name.trim() || category;
    fetchCovers(q);
  }, [category]);

  useEffect(() => {
    if (isEdit && id) {
      const local = trackers.find((t) => t._id === id);
      if (local) {
        setName(local.name || '');
        setDescription(local.description || '');
        setCategory(local.category || 'Health');
        if (local.coverImage) setCoverImage(local.coverImage);
        if (local.reminderTime) setReminderTime(local.reminderTime);
        if (local.coverIcon?.startsWith('buddy:')) {
          const b = parseInt(local.coverIcon.replace('buddy:', ''), 10);
          if (!isNaN(b)) setBuddy(b % 4);
        }
      }
      api.getTrackerById(id).then((res) => {
        if (res.success && res.data) {
          setName(res.data.name || '');
          setDescription(res.data.description || '');
          setCategory(res.data.category || 'Health');
          if (res.data.coverImage) setCoverImage(res.data.coverImage);
          if (res.data.reminderTime) setReminderTime(res.data.reminderTime);
          if (res.data.startDate) {
            setStartDate(new Date(res.data.startDate).toISOString().split('T')[0]);
          }
          if (res.data.coverIcon?.startsWith('buddy:')) {
            const b = parseInt(res.data.coverIcon.replace('buddy:', ''), 10);
            if (!isNaN(b)) setBuddy(b % 4);
          }
        }
      });
    }
  }, [isEdit, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setError('Please give your tracker a name (2+ characters).');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    const payload = {
      name: name.trim(),
      description: description.trim(),
      category: category as any,
      coverImage,
      coverIcon: `buddy:${buddy}`,
      reminderTime,
      startDate,
      frequency: frequency === 'Selected weekdays' ? 'weekdays' : frequency === 'Custom' ? 'custom' : 'daily',
      targetDays: 30,
    };

    try {
      if (isEdit && id) {
        await api.updateTracker(id, payload);
        refreshDashboard(true);
        navigate(`/tracker/${id}`, { state: { toastMessage: 'Changes saved' } });
      } else {
        const res = await api.createTracker(payload);
        refreshDashboard(true);
        const newId = res?.data?._id;
        navigate(newId ? `/tracker/${newId}` : '/trackers', {
          state: { toastMessage: 'Tracker created' },
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save tracker.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="app-container fd min-h-screen box-border"
      style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 14px) 18px 48px' }}
    >
      <div className="flex justify-between items-center">
        <button type="button" className="cb" aria-label="Close" onClick={() => navigate(-1)}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <h1 className="d" style={{ fontSize: 40, margin: '18px 0 6px' }}>
        {isEdit ? 'Edit tracker' : 'New progress'}
      </h1>
      <p style={{ margin: '0 0 18px', color: 'var(--tx2)', fontSize: 16 }}>
        What do you want to keep up?
      </p>

      <form onSubmit={handleSubmit}>
        <label className="lbl" htmlFor="fn">
          Tracker name
        </label>
        <input
          id="fn"
          className="inp mt-1.5"
          style={{ fontSize: 20, fontWeight: 700, padding: '16px 18px' }}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          placeholder="e.g. Eating Amla"
        />
        {error && (
          <div className="text-[13px] font-semibold mt-1.5 text-[var(--er)] animate-error-shake">
            {error}
          </div>
        )}

        <label className="lbl block mt-[18px]" htmlFor="fd">
          Why does it matter?
        </label>
        <textarea
          id="fd"
          className="inp mt-1.5 resize-none"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Your reason, in a line or two"
        />

        {/* Pick a Buddy */}
        <div className="lbl mt-5">Pick a buddy</div>
        <div className="flex gap-2.5 mt-2 overflow-x-auto no-scrollbar py-1">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={`Choose buddy ${i + 1}`}
              onClick={() => setBuddy(i)}
              style={{
                width: 76,
                height: 76,
                borderRadius: 24,
                border: `3px solid ${buddy === i ? 'var(--pr)' : 'transparent'}`,
                background: 'var(--card)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                flex: 'none',
              }}
            >
              <ProoflyBuddy variant={i} size={54} />
            </button>
          ))}
        </div>

        {/* Category */}
        <div className="lbl mt-5">Category</div>
        <div className="flex flex-wrap gap-2 mt-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`chip ${category === cat ? 'on' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Start Date & Reminder */}
        <div className="flex gap-2.5 mt-5">
          <div className="flex-1">
            <label className="lbl" htmlFor="fs">
              Start date
            </label>
            <input
              id="fs"
              type="date"
              className="inp mt-1.5"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <label className="lbl" htmlFor="ft">
              Reminder
            </label>
            <input
              id="ft"
              type="time"
              className="inp mt-1.5"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
            />
          </div>
        </div>

        {/* Frequency */}
        <div className="lbl mt-5">How often?</div>
        <div className="flex flex-wrap gap-2 mt-2">
          {FREQUENCIES.map((freq) => (
            <button
              key={freq}
              type="button"
              onClick={() => setFrequency(freq)}
              className={`chip ${frequency === freq ? 'on' : ''}`}
            >
              {freq}
            </button>
          ))}
        </div>

        {/* Unsplash Feed Poster Image */}
        <div className="lbl mt-5">Feed poster image (Unsplash)</div>
        <div className="flex gap-2 mt-2">
          <input
            type="text"
            className="inp flex-1"
            style={{ padding: '11px 16px', fontSize: 14 }}
            value={unsplashSearchQuery}
            onChange={(e) => setUnsplashSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (unsplashSearchQuery.trim()) fetchCovers(unsplashSearchQuery.trim());
              }
            }}
            placeholder="Search poster... (e.g. matcha, run)"
          />
          <button
            type="button"
            className="chip"
            style={{ height: 44 }}
            onClick={() => {
              if (unsplashSearchQuery.trim()) fetchCovers(unsplashSearchQuery.trim());
            }}
          >
            Find
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-2.5">
          {isLoadingCovers ? (
            <div className="col-span-4 py-4 text-center text-[13px] text-[var(--tx2)]">
              Loading Unsplash posters...
            </div>
          ) : (
            unsplashCovers.map((imgUrl, i) => {
              const isPicked = coverImage === imgUrl;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCoverImage(imgUrl)}
                  style={{
                    border: `2.5px solid ${isPicked ? 'var(--pr)' : 'transparent'}`,
                  }}
                  className="relative aspect-[16/10] rounded-[14px] overflow-hidden bg-[var(--card)] p-0"
                >
                  <img
                    src={imgUrl}
                    alt="Cover poster"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="mt-7">
          <button type="submit" className="btn" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Save changes' : 'Start tracking'}
          </button>
        </div>
      </form>
    </div>
  );
};
