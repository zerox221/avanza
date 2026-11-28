/**
 * Avanza Visual Progress Tracking SaaS - Tracker Card Component
 * Highlights daily capture status, streak, total photographs, and direct camera trigger.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Flame,
  ArrowRight,
  Clock,
  Sparkles,
  Lock,
} from 'lucide-react';
import { Tracker } from '../../types';
import { getImageUrl } from '../../services/api';

interface TrackerCardProps {
  tracker: Tracker;
  onOpenCapture: (tracker: Tracker) => void;
}

export const TrackerCard: React.FC<TrackerCardProps> = ({ tracker, onOpenCapture }) => {
  const isCaptured = tracker.todayCaptured;

  return (
    <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-5 shadow-lg hover:border-[#2547E8]/40 transition-all flex flex-col justify-between group">
      <div>
        {/* Header: Cover Icon & Category & Streak */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: tracker.coverColor || '#2547E8' }}
            >
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#8E99A8] block">
                {tracker.category}
              </span>
              <Link
                to={`/trackers/${tracker._id}`}
                className="font-heading font-bold text-base text-[#EEF0F2] group-hover:text-[#2547E8] transition-colors truncate max-w-[180px] sm:max-w-xs block"
              >
                {tracker.name}
              </Link>
            </div>
          </div>

          {/* Current Streak */}
          {tracker.currentStreak && tracker.currentStreak > 0 ? (
            <div className="flex items-center gap-1 bg-[#101114] border border-[#23262D] px-2.5 py-1 rounded-full text-xs font-semibold text-[#C6F04A]">
              <Flame className="w-3.5 h-3.5 fill-[#C6F04A] text-[#C6F04A]" />
              <span>{tracker.currentStreak}d</span>
            </div>
          ) : null}
        </div>

        {/* Description */}
        {tracker.description && (
          <p className="text-xs text-[#8E99A8] line-clamp-2 mb-4 leading-relaxed">
            {tracker.description}
          </p>
        )}

        {/* Today's Capture Status Hero Banner */}
        <div
          className={`p-3.5 rounded-xl border mb-4 transition-colors ${
            isCaptured
              ? 'bg-[#101114] border-[#C6F04A]/30'
              : 'bg-[#2547E8]/5 border-[#2547E8]/30'
          }`}
        >
          {isCaptured ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C6F04A] flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold text-[#EEF0F2] block">
                    Today's Progress Captured ✓
                  </span>
                  <span className="text-[10px] text-[#8E99A8]">
                    Next capture available tomorrow
                  </span>
                </div>
              </div>

              {tracker.todayPhoto && (
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#23262D] flex-shrink-0 bg-black">
                  <img
                    src={getImageUrl(tracker.todayPhoto.imageUrl)}
                    alt="Today"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#2547E8] animate-ping flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold text-[#EEF0F2] block">
                    Eligible for Today's Photo
                  </span>
                  <span className="text-[10px] text-[#8E99A8]">
                    1 live photo required daily
                  </span>
                </div>
              </div>

              <button
                onClick={() => onOpenCapture(tracker)}
                className="flex items-center gap-1.5 bg-[#2547E8] hover:bg-[#1f3bc9] text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 flex-shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Capture Now</span>
              </button>
            </div>
          )}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 py-3 border-t border-b border-[#23262D] text-center mb-4">
          <div>
            <span className="text-[10px] text-[#55606D] font-mono block">PHOTOS</span>
            <span className="text-sm font-bold text-[#EEF0F2]">
              {tracker.totalPhotos || 0}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-[#55606D] font-mono block">STREAK</span>
            <span className="text-sm font-bold text-[#EEF0F2]">
              {tracker.currentStreak || 0}d
            </span>
          </div>
          <div>
            <span className="text-[10px] text-[#55606D] font-mono block">CONSISTENCY</span>
            <span className="text-sm font-bold text-[#C6F04A]">
              {tracker.completionRate || 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Footer Link to Tracker Details */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-[#55606D] font-mono">
          Started {tracker.startDateStr}
        </span>

        <Link
          to={`/trackers/${tracker._id}`}
          className="flex items-center gap-1 text-xs font-semibold text-[#8E99A8] group-hover:text-[#EEF0F2] transition-colors"
        >
          <span>View Journey</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
