/**
 * Avanza Visual Progress Tracking SaaS - Personalized User Dashboard
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, getImageUrl } from '../services/api';
import { DashboardOverview, Tracker, Photo } from '../types';
import { Navbar } from '../components/layout/Navbar';
import { TrackerCard } from '../components/trackers/TrackerCard';
import { CreateTrackerModal } from '../components/trackers/CreateTrackerModal';
import { LiveCameraCaptureModal } from '../components/camera/LiveCameraCaptureModal';
import { PhotoDetailModal } from '../components/common/PhotoDetailModal';
import {
  Camera,
  PlusCircle,
  Flame,
  CheckCircle2,
  Trophy,
  Calendar,
  Sparkles,
  TrendingUp,
  Clock,
  ArrowRight,
  Layers,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [activeCaptureTracker, setActiveCaptureTracker] = useState<Tracker | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const fetchDashboard = async () => {
    try {
      const res = await api.getDashboard();
      if (res.success) {
        setData(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load dashboard:', err);
      setError(err.message || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [refreshKey]);

  // Handle successful photo capture
  const handlePhotoCaptured = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] pb-24 md:pb-12">
      <Navbar
        onOpenCreateTracker={() => setIsCreateOpen(true)}
        activeStreak={data?.streaks?.currentStreak || 0}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 flex flex-col gap-8">
        {/* User Greeting & Quick Action Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#23262D]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono uppercase tracking-wider text-[#C6F04A]">
                {data?.todayStr || 'TODAY'}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#55606D]" />
              <span className="text-xs text-[#8E99A8]">Timezone: {user?.timezone || 'UTC'}</span>
            </div>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-tight text-white">
              {getGreeting()}, {user?.name.split(' ')[0] || 'Friend'}
            </h1>
            <p className="text-xs sm:text-sm text-[#8E99A8] mt-0.5">
              One photo today keeps your visual proof alive.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center gap-2 bg-[#16181D] hover:bg-[#1D2027] border border-[#23262D] text-[#EEF0F2] px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
            >
              <PlusCircle className="w-4 h-4 text-[#2547E8]" />
              <span>Create Tracker</span>
            </button>

            {data?.activeTrackers?.some((t) => !t.todayCaptured) && (
              <button
                onClick={() => {
                  const firstUncaptured = data.activeTrackers.find((t) => !t.todayCaptured);
                  if (firstUncaptured) setActiveCaptureTracker(firstUncaptured);
                }}
                className="flex items-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-4 py-2 rounded-xl text-xs font-bold tracking-wide shadow-md shadow-[#2547E8]/20 transition-all active:scale-95"
              >
                <Camera className="w-4 h-4 text-[#C6F04A]" />
                <span>Capture Today's Proof</span>
              </button>
            )}
          </div>
        </div>

        {/* Dashboard Metrics Overview */}
        {loading ? (
          <div className="h-28 flex items-center justify-center text-[#8E99A8]">
            <div className="w-6 h-6 border-2 border-[#2547E8] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data ? (
          <>
            {/* Top Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Today's Capture Status */}
              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono font-semibold text-[#8E99A8] uppercase">
                    TODAY'S PROOF
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-[#2547E8]/10 flex items-center justify-center text-[#2547E8]">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                    {data.counts.todayCapturedCount}{' '}
                    <span className="text-sm font-normal text-[#55606D]">
                      / {data.counts.activeTrackers}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#8E99A8]">
                    {data.counts.todayRemainingCount === 0
                      ? 'All active trackers captured ✓'
                      : `${data.counts.todayRemainingCount} remaining today`}
                  </span>
                </div>
              </div>

              {/* Total Photos Captured */}
              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono font-semibold text-[#8E99A8] uppercase">
                    TOTAL PHOTOGRAPHS
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-[#5F31C4]/10 flex items-center justify-center text-[#5F31C4]">
                    <Camera className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                    {data.counts.totalPhotos}
                  </div>
                  <span className="text-[11px] text-[#8E99A8]">
                    Across {data.counts.totalTrackers} visual journeys
                  </span>
                </div>
              </div>

              {/* Current & Longest Streak */}
              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono font-semibold text-[#8E99A8] uppercase">
                    LONGEST STREAK
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-[#C6F04A]/10 flex items-center justify-center text-[#C6F04A]">
                    <Flame className="w-4 h-4 fill-[#C6F04A]" />
                  </div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl sm:text-3xl text-[#C6F04A]">
                    {data.streaks.longestStreak}
                    <span className="text-sm font-normal text-[#8E99A8]"> days</span>
                  </div>
                  <span className="text-[11px] text-[#8E99A8]">
                    Current active: {data.streaks.currentStreak} days
                  </span>
                </div>
              </div>

              {/* Consistency Rate */}
              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono font-semibold text-[#8E99A8] uppercase">
                    CONSISTENCY
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-[#2547E8]/10 flex items-center justify-center text-[#2547E8]">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                    {data.consistencyRate}%
                  </div>
                  <span className="text-[11px] text-[#8E99A8]">
                    Eligible tracking days completed
                  </span>
                </div>
              </div>
            </div>

            {/* Active Trackers Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#2547E8]" />
                  <h2 className="font-heading font-bold text-lg text-white">
                    Active Trackers ({data.activeTrackers.length})
                  </h2>
                </div>

                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="text-xs font-semibold text-[#2547E8] hover:text-[#5F31C4] flex items-center gap-1 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Tracker</span>
                </button>
              </div>

              {data.activeTrackers.length === 0 ? (
                /* Empty state */
                <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#2547E8]/10 border border-[#2547E8]/20 flex items-center justify-center text-[#2547E8] mb-4">
                    <Camera className="w-7 h-7" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white mb-2">
                    No Trackers Started Yet
                  </h3>
                  <p className="text-xs text-[#8E99A8] max-w-md mb-6 leading-relaxed">
                    Create your first tracker for fitness transformation, amla hair growth, plant care,
                    or creative practice to start capturing one photo every day.
                  </p>
                  <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-5 py-2.5 rounded-xl text-xs font-bold tracking-wide shadow-md transition-all active:scale-95"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create Your First Tracker</span>
                  </button>
                </div>
              ) : (
                /* Trackers Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.activeTrackers.map((tracker) => (
                    <TrackerCard
                      key={tracker._id}
                      tracker={tracker}
                      onOpenCapture={(t) => setActiveCaptureTracker(t)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Recent Progress Timeline Feed */}
            {data.recentPhotos && data.recentPhotos.length > 0 && (
              <div className="pt-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#C6F04A]" />
                    <h2 className="font-heading font-bold text-lg text-white">
                      Recent Visual Proof Feed
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                  {data.recentPhotos.map((photo) => (
                    <div
                      key={photo._id}
                      onClick={() => setSelectedPhoto(photo)}
                      className="group relative aspect-square rounded-xl overflow-hidden bg-black border border-[#23262D] cursor-pointer hover:border-[#2547E8] transition-all"
                    >
                      <img
                        src={getImageUrl(photo.imageUrl)}
                        alt={`Day ${photo.dayNumber}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-end">
                        <span className="text-[9px] font-mono font-bold text-[#C6F04A]">
                          DAY {photo.dayNumber}
                        </span>
                        <span className="text-[10px] text-white font-semibold truncate">
                          {photo.trackerName}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Milestone Achievements */}
            <div className="pt-4">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-4 h-4 text-[#C6F04A]" />
                <h2 className="font-heading font-bold text-lg text-white">
                  Milestone Achievements
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {data.milestones.map((m) => (
                  <div
                    key={m.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between transition-colors ${
                      m.unlocked
                        ? 'bg-[#16181D] border-[#C6F04A]/30'
                        : 'bg-[#101114] border-[#23262D] opacity-60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                            m.unlocked
                              ? 'bg-[#C6F04A] text-black'
                              : 'bg-[#1D2027] text-[#8E99A8]'
                          }`}
                        >
                          {m.unlocked ? '✓' : '•'}
                        </div>
                        <span className="text-[10px] font-mono text-[#8E99A8]">
                          {m.unlockedAt}
                        </span>
                      </div>
                      <h4 className="font-heading font-bold text-xs text-white mb-1">
                        {m.title}
                      </h4>
                      <p className="text-[11px] text-[#8E99A8] line-clamp-2 leading-relaxed">
                        {m.description}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-[#101114] h-1.5 rounded-full mt-3 overflow-hidden border border-[#23262D]">
                      <div
                        className="bg-[#C6F04A] h-full rounded-full transition-all"
                        style={{ width: `${m.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>

      {/* Create Tracker Modal */}
      <CreateTrackerModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onTrackerCreated={() => setRefreshKey((prev) => prev + 1)}
      />

      {/* Live Camera Capture Modal */}
      {activeCaptureTracker && (
        <LiveCameraCaptureModal
          tracker={activeCaptureTracker}
          isOpen={!!activeCaptureTracker}
          onClose={() => setActiveCaptureTracker(null)}
          onSuccess={handlePhotoCaptured}
        />
      )}

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <PhotoDetailModal
          photo={selectedPhoto}
          trackerId={selectedPhoto.trackerId}
          isOpen={!!selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
        />
      )}
    </div>
  );
};
