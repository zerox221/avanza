/**
 * Avanza Visual Progress Tracking SaaS - Tracker Detail Page
 * Features the today's capture hero banner, monthly photo heatmap,
 * photo timeline gallery, before-and-after split slider, and shareable progress cards.
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api, getImageUrl } from '../services/api';
import { Tracker, Photo } from '../types';
import { Navbar } from '../components/layout/Navbar';
import { MonthlyHeatmap } from '../components/heatmap/MonthlyHeatmap';
import { BeforeAfterSlider } from '../components/comparison/BeforeAfterSlider';
import { ShareCardGenerator } from '../components/social/ShareCardGenerator';
import { LiveCameraCaptureModal } from '../components/camera/LiveCameraCaptureModal';
import { EditTrackerModal } from '../components/trackers/EditTrackerModal';
import { PhotoDetailModal } from '../components/common/PhotoDetailModal';
import {
  Camera,
  Calendar,
  CheckCircle2,
  Columns,
  Share2,
  Clock,
  ArrowLeft,
  Settings,
  Lock,
  Layers,
} from 'lucide-react';

export const TrackerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'heatmap' | 'timeline' | 'comparison'>('heatmap');

  // Modals
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [isShareOpen, setIsShareOpen] = useState<boolean>(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [shareBeforePhoto, setShareBeforePhoto] = useState<Photo | null>(null);
  const [shareAfterPhoto, setShareAfterPhoto] = useState<Photo | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const fetchTrackerData = async () => {
    if (!id) return;
    try {
      const [trackerRes, photosRes] = await Promise.all([
        api.getTrackerById(id),
        api.getTrackerPhotos(id),
      ]);

      if (trackerRes.success) setTracker(trackerRes.data);
      if (photosRes.success) setPhotos(photosRes.data);
    } catch (err: any) {
      console.error('Failed to load tracker details:', err);
      setError(err.message || 'Could not load tracker.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackerData();
  }, [id, refreshKey]);

  const handleCaptureSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#2547E8] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !tracker) {
    return (
      <div className="min-h-screen bg-[#101114] text-[#EEF0F2] flex flex-col items-center justify-center p-4">
        <p className="text-sm text-red-400 mb-4">{error || 'Tracker not found'}</p>
        <Link
          to="/dashboard"
          className="bg-[#16181D] border border-[#23262D] px-4 py-2 rounded-xl text-xs font-semibold"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isTodayCaptured = tracker.todayCaptured;

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] pb-24 md:pb-12">
      <Navbar activeStreak={tracker.currentStreak || 0} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col gap-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 text-xs text-[#8E99A8] hover:text-[#EEF0F2] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Trackers</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsShareOpen(true)}
              className="flex items-center gap-1.5 bg-[#16181D] hover:bg-[#1D2027] border border-[#23262D] text-[#EEF0F2] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#2547E8]" />
              <span>Share Cards</span>
            </button>

            <button
              onClick={() => setIsEditOpen(true)}
              className="p-1.5 bg-[#16181D] hover:bg-[#1D2027] border border-[#23262D] text-[#8E99A8] hover:text-[#EEF0F2] rounded-lg transition-colors"
              title="Tracker Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tracker Header Card */}
        <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg flex-shrink-0"
              style={{ backgroundColor: tracker.coverColor || '#2547E8' }}
            >
              <Camera className="w-7 h-7" />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#C6F04A] bg-[#C6F04A]/10 px-2 py-0.5 rounded border border-[#C6F04A]/30">
                  {tracker.category}
                </span>
                <span className="text-xs text-[#55606D] font-mono">
                  Started {tracker.startDateStr}
                </span>
              </div>
              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                {tracker.name}
              </h1>
              {tracker.description && (
                <p className="text-xs sm:text-sm text-[#8E99A8] mt-1 max-w-xl leading-relaxed">
                  {tracker.description}
                </p>
              )}
            </div>
          </div>

          {/* Key Tracker Numbers */}
          <div className="grid grid-cols-3 gap-3 bg-[#101114] p-3 rounded-xl border border-[#23262D] text-center">
            <div>
              <span className="text-[10px] text-[#55606D] font-mono block">PHOTOS</span>
              <span className="text-base font-bold text-white">{tracker.totalPhotos || 0}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#55606D] font-mono block">STREAK</span>
              <span className="text-base font-bold text-[#C6F04A]">
                {tracker.currentStreak || 0}d
              </span>
            </div>
            <div>
              <span className="text-[10px] text-[#55606D] font-mono block">CONSISTENCY</span>
              <span className="text-base font-bold text-white">
                {tracker.completionRate || 0}%
              </span>
            </div>
          </div>
        </div>

        {/* TODAY'S CAPTURE HERO BANNER */}
        <div
          className={`rounded-2xl border p-5 sm:p-6 transition-all ${
            isTodayCaptured
              ? 'bg-[#16181D] border-[#C6F04A]/30'
              : 'bg-gradient-to-r from-[#2547E8]/10 via-[#16181D] to-[#101114] border-[#2547E8]/40 shadow-lg'
          }`}
        >
          {isTodayCaptured && tracker.todayPhoto ? (
            /* Already Captured State */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div
                  onClick={() => setSelectedPhoto(tracker.todayPhoto || null)}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-black border border-[#23262D] flex-shrink-0 cursor-pointer group relative shadow-md"
                >
                  <img
                    src={getImageUrl(tracker.todayPhoto.imageUrl)}
                    alt="Today"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] text-white font-bold">
                    View
                  </div>
                </div>

                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C6F04A]/10 border border-[#C6F04A]/30 text-xs font-bold text-[#C6F04A] mb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Today's Progress Captured ✓</span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-white">
                    Day {tracker.todayPhoto.dayNumber} Proof Recorded
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-[#8E99A8] mt-1 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#2547E8]" />
                      {tracker.todayPhoto.captureDateStr}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#2547E8]" />
                      {tracker.todayPhoto.captureTimeStr}
                    </span>
                  </div>
                </div>
              </div>

              {/* Disabled Camera Button with Explanation */}
              <div className="flex flex-col items-center sm:items-end gap-1 w-full sm:w-auto">
                <button
                  disabled
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#101114] border border-[#23262D] text-[#8E99A8] px-5 py-2.5 rounded-xl text-xs font-semibold cursor-not-allowed opacity-80"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Captured for Today</span>
                </button>
                <span className="text-[11px] text-[#55606D] font-mono">
                  Your next capture is available tomorrow.
                </span>
              </div>
            </div>
          ) : (
            /* Ready for Capture State */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#2547E8]/20 border border-[#2547E8]/40 text-xs font-bold text-[#EEF0F2] mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C6F04A] animate-ping" />
                  <span>Daily Evidence Window Open</span>
                </div>
                <h3 className="font-heading font-bold text-lg sm:text-xl text-white">
                  Capture Today's Photograph
                </h3>
                <p className="text-xs text-[#8E99A8] mt-0.5">
                  One photograph per day. Uses your device's live camera with certified server timestamp.
                </p>
              </div>

              <button
                onClick={() => setIsCameraOpen(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-6 py-3 rounded-xl text-xs font-bold tracking-wide shadow-lg shadow-[#2547E8]/25 transition-all active:scale-95"
              >
                <Camera className="w-4 h-4 text-[#C6F04A]" />
                <span>Launch Live Camera</span>
              </button>
            </div>
          )}
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 border-b border-[#23262D] pb-1">
          {[
            { id: 'heatmap', label: 'Monthly Heatmap', icon: Calendar },
            { id: 'timeline', label: `Photo Timeline (${photos.length})`, icon: Layers },
            { id: 'comparison', label: 'Before & After', icon: Columns },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#16181D] text-white border border-[#23262D]'
                    : 'text-[#8E99A8] hover:text-[#EEF0F2] hover:bg-[#16181D]/50'
                }`}
              >
                <Icon className="w-4 h-4 text-[#2547E8]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {activeTab === 'heatmap' && (
          <MonthlyHeatmap
            trackerId={tracker._id}
            onSelectPhoto={(photo: any) => setSelectedPhoto(photo)}
            refreshTrigger={refreshKey}
          />
        )}

        {activeTab === 'timeline' && (
          <div className="flex flex-col gap-4">
            {photos.length === 0 ? (
              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-10 text-center flex flex-col items-center justify-center">
                <Camera className="w-8 h-8 text-[#55606D] mb-2" />
                <h4 className="font-heading font-bold text-base text-white mb-1">
                  Timeline Empty
                </h4>
                <p className="text-xs text-[#8E99A8]">
                  Your chronological gallery will grow day by day with each live capture.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map((photo) => (
                  <div
                    key={photo._id}
                    onClick={() => setSelectedPhoto(photo)}
                    className="bg-[#16181D] border border-[#23262D] rounded-xl overflow-hidden hover:border-[#2547E8] transition-all cursor-pointer group flex flex-col"
                  >
                    <div className="aspect-square bg-black relative overflow-hidden">
                      <img
                        src={getImageUrl(photo.imageUrl)}
                        alt={`Day ${photo.dayNumber}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-mono font-bold text-[#C6F04A]">
                        DAY {photo.dayNumber}
                      </div>
                    </div>

                    <div className="p-3 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[11px] text-[#8E99A8] font-mono">
                        <span>{photo.captureDateStr}</span>
                        <span>{photo.captureTimeStr}</span>
                      </div>
                      {photo.note ? (
                        <p className="text-xs text-[#EEF0F2] line-clamp-2 italic">
                          "{photo.note}"
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#55606D] italic">No note added</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'comparison' && (
          <BeforeAfterSlider
            photos={photos}
            trackerName={tracker.name}
            onOpenShareCard={(b: Photo, a: Photo) => {
              setShareBeforePhoto(b);
              setShareAfterPhoto(a);
              setIsShareOpen(true);
            }}
          />
        )}
      </div>

      {/* Live Camera Modal */}
      <LiveCameraCaptureModal
        tracker={tracker}
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onSuccess={handleCaptureSuccess}
      />

      {/* Edit Tracker Modal */}
      <EditTrackerModal
        tracker={tracker}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onTrackerUpdated={() => setRefreshKey((prev) => prev + 1)}
        onTrackerDeleted={() => navigate('/dashboard')}
      />

      {/* Share Cards Modal */}
      <ShareCardGenerator
        tracker={tracker}
        photos={photos}
        beforePhoto={shareBeforePhoto}
        afterPhoto={shareAfterPhoto}
        isOpen={isShareOpen}
        onClose={() => {
          setIsShareOpen(false);
          setShareBeforePhoto(null);
          setShareAfterPhoto(null);
        }}
      />

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <PhotoDetailModal
          photo={selectedPhoto}
          trackerId={tracker._id}
          isOpen={!!selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          onNoteUpdated={() => setRefreshKey((prev) => prev + 1)}
        />
      )}
    </div>
  );
};
