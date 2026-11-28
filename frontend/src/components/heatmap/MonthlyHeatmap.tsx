/**
 * Avanza Visual Progress Tracking SaaS - Monthly Photo Heatmap
 * Displays calendar with blue completed photo dates, grey empty dates,
 * lime selected highlight, today highlight, and photo inspection popup.
 */

import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Image as ImageIcon,
  Clock,
  Sparkles,
} from 'lucide-react';
import { api, getImageUrl } from '../../services/api';
import { HeatmapDay, MonthlyHeatmapResponse } from '../../types';

interface MonthlyHeatmapProps {
  trackerId: string;
  onSelectPhoto?: (photo: any) => void;
  refreshTrigger?: number;
}

export const MonthlyHeatmap: React.FC<MonthlyHeatmapProps> = ({
  trackerId,
  onSelectPhoto,
  refreshTrigger = 0,
}) => {
  const now = new Date();
  const [currentYear, setCurrentYear] = useState<number>(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(now.getMonth() + 1); // 1-12
  const [data, setData] = useState<MonthlyHeatmapResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedDay, setSelectedDay] = useState<HeatmapDay | null>(null);

  const fetchHeatmap = async (yr: number, mo: number) => {
    setLoading(true);
    try {
      const res = await api.getMonthlyHeatmap(trackerId, yr, mo);
      setData(res);
      // Auto-select today if present in this month, or first captured photo
      const todayMatch = res.days.find((d) => d.isToday);
      if (todayMatch) {
        setSelectedDay(todayMatch);
      } else {
        const firstCaptured = res.days.find((d) => d.status === 'captured');
        setSelectedDay(firstCaptured || res.days[0] || null);
      }
    } catch (err) {
      console.error('Failed to load heatmap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeatmap(currentYear, currentMonth);
  }, [trackerId, currentYear, currentMonth, refreshTrigger]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const weekDayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-5 shadow-lg flex flex-col gap-5">
      {/* Header: Month Selector & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#23262D]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2547E8]/10 border border-[#2547E8]/20 flex items-center justify-center text-[#2547E8]">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-[#EEF0F2]">
              {monthNames[currentMonth - 1]} {currentYear}
            </h3>
            <p className="text-xs text-[#8E99A8]">Monthly Visual Consistency Heatmap</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Monthly Captured Count Badge */}
          {data && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#101114] border border-[#23262D] text-xs font-semibold text-[#EEF0F2]">
              <span className="w-2 h-2 rounded-full bg-[#2547E8]" />
              <span>
                {data.capturedCount} / {data.daysInMonth} Days
              </span>
            </div>
          )}

          {/* Month Navigation Buttons */}
          <div className="flex items-center gap-1 bg-[#101114] border border-[#23262D] rounded-lg p-0.5">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-[#8E99A8] hover:text-[#EEF0F2] hover:bg-[#16181D] rounded transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-[#8E99A8] hover:text-[#EEF0F2] hover:bg-[#16181D] rounded transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-2 text-[#8E99A8]">
          <div className="w-6 h-6 border-2 border-[#2547E8] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs">Loading monthly progress...</span>
        </div>
      ) : data ? (
        <div className="flex flex-col gap-2">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {weekDayLabels.map((day) => (
              <span key={day} className="text-[11px] font-semibold text-[#55606D] uppercase tracking-wider py-1">
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {/* Empty slots for first week offset */}
            {Array.from({ length: data.firstDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} className="aspect-square opacity-0 pointer-events-none" />
            ))}

            {/* Actual Month Days */}
            {data.days.map((dayItem) => {
              const isCaptured = dayItem.status === 'captured';
              const isSelected = selectedDay?.dateStr === dayItem.dateStr;
              const isToday = dayItem.isToday;

              return (
                <button
                  key={dayItem.dateStr}
                  onClick={() => setSelectedDay(dayItem)}
                  className={`group relative aspect-square rounded-xl p-1 sm:p-1.5 flex flex-col items-center justify-between transition-all text-xs font-semibold ${
                    isSelected
                      ? 'ring-2 ring-[#C6F04A] bg-[#1D2027]'
                      : 'hover:bg-[#1D2027]'
                  } ${
                    isCaptured
                      ? 'bg-[#2547E8] text-white shadow-sm shadow-[#2547E8]/20'
                      : 'bg-[#101114] text-[#8E99A8] border border-[#23262D]'
                  } ${
                    isToday ? 'border-2 border-[#C6F04A]' : ''
                  }`}
                >
                  {/* Day Number */}
                  <div className="w-full flex items-center justify-between">
                    <span className={`text-[10px] sm:text-xs ${isCaptured ? 'text-white' : 'text-[#8E99A8]'}`}>
                      {dayItem.day}
                    </span>
                    {isToday && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C6F04A]" title="Today" />
                    )}
                  </div>

                  {/* Captured indicator dot or photo icon */}
                  {isCaptured ? (
                    <div className="w-full flex justify-end">
                      <ImageIcon className="w-3 h-3 text-white/90" />
                    </div>
                  ) : (
                    <div className="w-1 h-1 rounded-full bg-[#23262D]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-[11px] text-[#8E99A8] border-t border-[#23262D] mt-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#2547E8]" />
                <span>Captured Photo (Blue)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#101114] border border-[#23262D]" />
                <span>No Photo (Grey)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md ring-2 ring-[#C6F04A] bg-[#1D2027]" />
                <span>Selected Date (Lime)</span>
              </div>
            </div>
            <span className="font-mono text-[#55606D]">Strict Verified Data</span>
          </div>
        </div>
      ) : null}

      {/* Selected Day Inspection Card */}
      {selectedDay && (
        <div className="mt-2 p-4 rounded-xl bg-[#101114] border border-[#23262D] transition-all">
          {selectedDay.status === 'captured' && selectedDay.photo ? (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Photo Thumbnail */}
              <div
                onClick={() => onSelectPhoto && onSelectPhoto(selectedDay.photo)}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-black border border-[#23262D] cursor-pointer group relative flex-shrink-0"
              >
                <img
                  src={getImageUrl(selectedDay.photo.imageUrl)}
                  alt={`Day ${selectedDay.photo.dayNumber}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-bold">
                  View Full
                </div>
              </div>

              {/* Photo Details */}
              <div className="flex-1 flex flex-col justify-center text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#C6F04A] text-black">
                    DAY {selectedDay.photo.dayNumber}
                  </span>
                  <span className="text-xs font-semibold text-[#EEF0F2]">
                    {selectedDay.dateStr}
                  </span>
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-[#8E99A8] mb-2">
                  <Clock className="w-3.5 h-3.5 text-[#2547E8]" />
                  <span>Captured at {selectedDay.photo.captureTimeStr}</span>
                </div>

                {selectedDay.photo.note ? (
                  <p className="text-xs text-[#EEF0F2] bg-[#16181D] p-2.5 rounded-lg border border-[#23262D] italic">
                    "{selectedDay.photo.note}"
                  </p>
                ) : (
                  <p className="text-xs text-[#55606D] italic">No note added for this day.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="py-2 text-center text-xs text-[#8E99A8] flex flex-col items-center justify-center gap-1">
              <span className="font-semibold text-[#EEF0F2]">{selectedDay.dateStr}</span>
              <p className="text-[#55606D]">{selectedDay.message || 'No photo captured on this day'}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
