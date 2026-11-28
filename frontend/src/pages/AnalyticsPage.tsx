/**
 * Avanza Visual Progress Tracking SaaS - Detailed Analytics Page
 */

import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Navbar } from '../components/layout/Navbar';
import {
  BarChart3,
  TrendingUp,
  Camera,
  Flame,
  Calendar,
  Layers,
  Award,
} from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [analyticsRes, dashRes] = await Promise.all([
          api.getAnalytics(),
          api.getDashboard(),
        ]);
        if (analyticsRes.success) setData(analyticsRes.data);
        if (dashRes.success) setDashboardData(dashRes.data);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-[#101114] text-[#EEF0F2] pb-24 md:pb-12">
      <Navbar activeStreak={dashboardData?.streaks?.currentStreak || 0} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col gap-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-[#2547E8]" />
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
              Progress & Consistency Analytics
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#8E99A8]">
            Evidence-backed data measuring your dedication across all visual trackers.
          </p>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-[#2547E8] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* High Level Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-5">
                <span className="text-[11px] font-mono text-[#8E99A8] uppercase block mb-1">
                  TOTAL PHOTOGRAPHS
                </span>
                <span className="font-heading font-extrabold text-3xl text-white">
                  {data?.totalPhotos || 0}
                </span>
                <span className="text-[11px] text-[#55606D] block mt-1">Verified server captures</span>
              </div>

              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-5">
                <span className="text-[11px] font-mono text-[#8E99A8] uppercase block mb-1">
                  LONGEST STREAK
                </span>
                <span className="font-heading font-extrabold text-3xl text-[#C6F04A]">
                  {dashboardData?.streaks?.longestStreak || 0}d
                </span>
                <span className="text-[11px] text-[#55606D] block mt-1">
                  Current: {dashboardData?.streaks?.currentStreak || 0}d
                </span>
              </div>

              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-5">
                <span className="text-[11px] font-mono text-[#8E99A8] uppercase block mb-1">
                  CONSISTENCY RATE
                </span>
                <span className="font-heading font-extrabold text-3xl text-white">
                  {dashboardData?.consistencyRate || 0}%
                </span>
                <span className="text-[11px] text-[#55606D] block mt-1">Eligible tracking days</span>
              </div>

              <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-5">
                <span className="text-[11px] font-mono text-[#8E99A8] uppercase block mb-1">
                  ACTIVE TRACKERS
                </span>
                <span className="font-heading font-extrabold text-3xl text-white">
                  {dashboardData?.counts?.activeTrackers || 0}
                </span>
                <span className="text-[11px] text-[#55606D] block mt-1">
                  Total created: {data?.totalTrackers || 0}
                </span>
              </div>
            </div>

            {/* 14-Day Visual Capture Activity Trend */}
            <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-heading font-bold text-base text-white">
                    14-Day Activity Barometer
                  </h3>
                  <p className="text-xs text-[#8E99A8]">Daily captures submitted over the past 2 weeks</p>
                </div>
                <span className="text-xs font-mono font-semibold text-[#C6F04A] bg-[#C6F04A]/10 px-2.5 py-1 rounded-full border border-[#C6F04A]/30">
                  Daily Proof Cadence
                </span>
              </div>

              <div className="flex items-end justify-between gap-1 sm:gap-2 h-44 pt-6">
                {data?.trendDays?.map((d: any) => {
                  const maxCount = Math.max(...data.trendDays.map((x: any) => x.count), 3);
                  const heightPercent = Math.max(12, Math.round((d.count / maxCount) * 100));
                  const hasCaptures = d.count > 0;

                  return (
                    <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div className="w-full flex flex-col items-center justify-end h-full">
                        <div
                          className={`w-full max-w-[28px] rounded-lg transition-all flex items-center justify-center ${
                            hasCaptures
                              ? 'bg-[#2547E8] text-white font-bold text-[10px]'
                              : 'bg-[#101114] border border-[#23262D] text-[#55606D] text-[9px]'
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        >
                          {hasCaptures ? d.count : ''}
                        </div>
                      </div>
                      <span className="text-[9px] sm:text-[10px] font-mono text-[#55606D] truncate max-w-[34px]">
                        {d.label.split(',')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Distribution */}
            <div className="bg-[#16181D] border border-[#23262D] rounded-2xl p-6">
              <h3 className="font-heading font-bold text-base text-white mb-1">
                Category Journey Breakdown
              </h3>
              <p className="text-xs text-[#8E99A8] mb-6">Distribution of photos captured per category</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data?.categories?.map((cat: any) => (
                  <div
                    key={cat.category}
                    className="p-4 rounded-xl bg-[#101114] border border-[#23262D] flex items-center justify-between"
                  >
                    <div>
                      <span className="text-xs font-bold text-white block">{cat.category}</span>
                      <span className="text-[11px] text-[#8E99A8]">
                        {cat.trackers} {cat.trackers === 1 ? 'journey' : 'journeys'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-[#16181D] px-2.5 py-1 rounded-lg border border-[#23262D]">
                      <Camera className="w-3.5 h-3.5 text-[#2547E8]" />
                      <span className="text-xs font-bold text-[#EEF0F2]">{cat.photos}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
