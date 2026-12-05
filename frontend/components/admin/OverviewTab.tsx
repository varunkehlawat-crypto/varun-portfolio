'use client';

import { useState } from 'react';
import {
  Activity,
  Eye,
  FileText,
  FolderGit2,
  Mail,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type {
  ActivityCategory,
  ActivityLogRecord,
  ActivityOverviewStats,
} from '@/backend/lib/portfolio-types';

interface OverviewTabProps {
  stats: ActivityOverviewStats;
  logs: ActivityLogRecord[];
  onRefresh: (category?: ActivityCategory) => Promise<void>;
  onClearOldLogs: (olderThanDays: number) => Promise<void>;
  onGoToMessages: () => void;
}

const FILTERS: { label: string; value: ActivityCategory | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Visitors', value: 'visitor' },
  { label: 'Messages', value: 'message' },
  { label: 'Admin Edits', value: 'admin' },
];

function formatRelativeTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function OverviewTab({
  stats,
  logs,
  onRefresh,
  onClearOldLogs,
  onGoToMessages,
}: OverviewTabProps) {
  const [filter, setFilter] = useState<ActivityCategory | 'all'>('all');
  const [loading, setLoading] = useState(false);

  async function applyFilter(next: ActivityCategory | 'all') {
    setFilter(next);
    setLoading(true);
    try {
      await onRefresh(next === 'all' ? undefined : next);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-1">
          Dashboard Overview
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA]">
          Site Activity &amp; <span className="italic text-[#E8552E]">Telemetry</span>
        </h1>
      </div>

      {/* 4 Factual KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#8E8880]">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              Page Views (7d)
            </span>
            <Eye className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl text-[#F4F1EA]">{stats.pageViews7d}</div>
          <div className="font-mono text-[11px] text-[#8E8880]">
            30d total: {stats.pageViews30d}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#8E8880]">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              Project Clicks
            </span>
            <FolderGit2 className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl text-[#F4F1EA]">{stats.projectClicks}</div>
          <div className="font-mono text-[11px] text-[#8E8880]">Live Demo &amp; Code</div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#8E8880]">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              Resume Clicks
            </span>
            <FileText className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl text-[#F4F1EA]">{stats.resumeClicks}</div>
          <div className="font-mono text-[11px] text-[#8E8880]">Tracked opens</div>
        </div>

        <button
          type="button"
          onClick={onGoToMessages}
          className="glass-card rounded-2xl p-5 space-y-2 text-left hover:border-[#E8552E] transition-colors"
        >
          <div className="flex items-center justify-between text-[#8E8880]">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              Unread Messages
            </span>
            <Mail className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl text-[#F4F1EA]">{stats.unreadMessages}</div>
          <div className="font-mono text-[11px] text-[#8E8880]">
            {stats.totalMessages} total inquiries →
          </div>
        </button>
      </div>

      {/* Live Activity Feed */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
            <h2 className="font-serif text-2xl text-[#F4F1EA]">Recent Activity Feed</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyFilter(filter)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full text-xs border border-white/[0.14] text-[#F4F1EA] hover:border-[#E8552E]"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#E8552E] ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => onClearOldLogs(30)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full text-xs border border-white/[0.12] text-[#A8A298] hover:text-[#F4F1EA] hover:border-red-400/40"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Old (30d+)</span>
            </button>

            <button
              type="button"
              onClick={() => onClearOldLogs(0)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full text-xs border border-red-400/25 text-red-200 hover:bg-red-950/35"
            >
              <span>Clear All</span>
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => {
            const active = filter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => applyFilter(item.value)}
                aria-pressed={active}
                className={`min-h-[38px] px-3.5 rounded-full font-mono text-xs transition-colors ${
                  active
                    ? 'bg-[#E8552E] text-[#070707] font-semibold'
                    : 'bg-white/[0.04] border border-white/[0.1] text-[#C8C2B8] hover:border-[#E8552E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Activity Rows */}
        {logs.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-white/[0.1] rounded-xl text-sm text-[#8E8880]">
            No activity events recorded for this filter yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full border flex-shrink-0 ${
                      log.category === 'admin'
                        ? 'bg-[#E8552E]/15 border-[#E8552E]/45 text-[#FF7849]'
                        : log.category === 'message'
                          ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-300'
                          : 'bg-white/[0.04] border-white/[0.12] text-[#D6D0C6]'
                    }`}
                  >
                    {log.category}
                  </span>

                  <span className="text-[#F4F1EA] truncate">
                    {log.detail || log.eventType}
                  </span>

                  {log.deviceType && (
                    <span className="font-mono text-[10px] text-[#8E8880] hidden md:inline">
                      [{log.deviceType}]
                    </span>
                  )}
                </div>

                <span className="font-mono text-[11px] text-[#8E8880] flex-shrink-0">
                  {formatRelativeTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
