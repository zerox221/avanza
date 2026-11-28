import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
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
  const currentActualYear = now.getFullYear();
  const currentActualMonth = now.getMonth() + 1;

  const [currentYear, setCurrentYear] = useState<number>(currentActualYear);
  const [currentMonth, setCurrentMonth] = useState<number>(currentActualMonth);
  const [data, setData] = useState<MonthlyHeatmapResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedDay, setSelectedDay] = useState<HeatmapDay | null>(null);

  const isCurrentMonthOrFuture =
    currentYear > currentActualYear ||
    (currentYear === currentActualYear && currentMonth >= currentActualMonth);

  const fetchHeatmap = async (yr: number, mo: number) => {
    setLoading(true);
    try {
      const res = await api.getMonthlyHeatmap(trackerId, yr, mo);
      setData(res);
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
    if (isCurrentMonthOrFuture) return; // Cannot go into the future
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
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="font-sora font-bold text-lg text-[var(--tx)]">
            {monthNames[currentMonth - 1]} {currentYear}
          </h3>
          {data && (
            <span className="text-xs text-[var(--tx2)] font-mono">
              {data.capturedCount} of {data.daysInMonth} days completed
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevMonth}
            className="w-8 h-8 rounded-full bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)] hover:text-[var(--tx)] transition-colors"
            title="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={handleNextMonth}
            disabled={isCurrentMonthOrFuture}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              isCurrentMonthOrFuture
                ? 'opacity-30 cursor-not-allowed text-[var(--tx2)]'
                : 'bg-[var(--chip)] text-[var(--tx2)] hover:text-[var(--tx)]'
            }`}
            title="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Weekday Labels (S M T W T F S) */}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {weekDays.map((d, i) => (
          <span key={i} className="text-[11px] font-bold text-[var(--tx2)] py-1 font-mono">
            {d}
          </span>
        ))}
      </div>

      {/* Days Grid: 7-column, gap 6, cells 56px high, radius 12 */}
      {loading ? (
        <div className="h-48 flex items-center justify-center text-xs text-[var(--tx2)] font-mono animate-pulse">
          Loading calendar...
        </div>
      ) : data ? (
        <div className="grid grid-cols-7 gap-1.5">
          {/* Empty prefix cells for weekday alignment */}
          {Array.from({ length: data.firstDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-[56px] rounded-[12px] bg-transparent" />
          ))}

          {/* Actual days */}
          {data.days.map((day) => {
            const isSelected = selectedDay?.dateStr === day.dateStr;
            const hasPhoto = day.status === 'captured' && Boolean(day.photo?.imageUrl);
            const photoSrc = hasPhoto && day.photo ? getImageUrl(day.photo.imageUrl) : null;

            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`h-[56px] rounded-[12px] relative overflow-hidden flex flex-col items-center justify-between p-1 transition-all group ${
                  day.isFuture
                    ? 'opacity-40 bg-[var(--chip)]/40 cursor-default'
                    : hasPhoto
                    ? 'shadow-sm'
                    : 'bg-[var(--chip)] hover:bg-[var(--bd)]'
                } ${
                  day.isToday ? 'ring-2 ring-[var(--pr)] ring-offset-1 ring-offset-[var(--bg)]' : ''
                } ${
                  isSelected ? 'outline outline-2 outline-[#C6F04A] scale-[1.03] z-10' : ''
                }`}
              >
                {/* Background photo thumbnail */}
                {hasPhoto && photoSrc ? (
                  <>
                    <img
                      src={photoSrc}
                      alt={`Day ${day.day}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/15 transition-colors" />
                  </>
                ) : null}

                {/* Day Number Pill */}
                <span
                  className={`text-[11px] font-bold font-mono px-1.5 py-0.5 rounded-full z-10 leading-none ${
                    hasPhoto
                      ? 'bg-black/70 text-white'
                      : day.isToday
                      ? 'bg-[var(--pr)] text-white'
                      : 'text-[var(--tx)]'
                  }`}
                >
                  {day.day}
                </span>

                {/* Status Dot / Verification indicator */}
                {hasPhoto ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6F04A] z-10 mb-0.5" />
                ) : (
                  <span className="text-[9px] text-[var(--tx2)] z-10 leading-none">
                    {day.isToday ? 'today' : ''}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Selected Day Detail Card */}
      {selectedDay && (
        <div className="mt-2 p-3.5 rounded-[16px] bg-[var(--card)] border border-[var(--bd)] flex items-center justify-between gap-3 shadow-sm animate-fade-in">
          <div className="flex items-center gap-3 min-w-0">
            {selectedDay.status === 'captured' && selectedDay.photo?.imageUrl ? (
              <button
                type="button"
                onClick={() => onSelectPhoto && onSelectPhoto(selectedDay.photo)}
                className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-[var(--bd)] hover:scale-105 transition-transform"
              >
                <img
                  src={getImageUrl(selectedDay.photo.imageUrl)}
                  alt="Captured"
                  className="w-full h-full object-cover"
                />
              </button>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[var(--chip)] flex items-center justify-center text-[var(--tx2)] shrink-0">
                <CalendarIcon size={20} />
              </div>
            )}

            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-sora font-semibold text-sm text-[var(--tx)] truncate">
                {new Date(selectedDay.dateStr + 'T00:00:00').toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <span className="text-xs text-[var(--tx2)] truncate">
                {selectedDay.status === 'captured'
                  ? selectedDay.photo?.note || `Day ${selectedDay.photo?.dayNumber || selectedDay.day} captured`
                  : selectedDay.isFuture
                  ? 'Upcoming day'
                  : 'No photo captured on this day'}
              </span>
            </div>
          </div>

          {selectedDay.status === 'captured' && (
            <button
              type="button"
              onClick={() => onSelectPhoto && onSelectPhoto(selectedDay.photo)}
              className="px-3 py-1.5 rounded-lg bg-[var(--chip)] text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bd)] transition-colors shrink-0"
            >
              View photo
            </button>
          )}
        </div>
      )}
    </div>
  );
};
