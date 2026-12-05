'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { GitCommit, Flame, Trophy, Calendar, ExternalLink, RefreshCw } from 'lucide-react';

type ContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

type ApiResponse = {
  total: { lastYear: number };
  contributions: ContributionDay[];
};

type TooltipState = {
  visible: boolean;
  x: number;
  y: number;
  date: string;
  count: number;
};

const FETCH_TIMEOUT_MS = 8000;

const LEVEL_COLORS = [
  'rgba(255, 255, 255, 0.05)',
  'rgba(16, 185, 129, 0.25)',
  'rgba(16, 185, 129, 0.50)',
  'rgba(16, 185, 129, 0.78)',
  '#10b981',
];

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildWeeks(contributions: ContributionDay[]): (ContributionDay | null)[][] {
  if (!contributions.length) return [];
  const firstDate = new Date(contributions[0].date);
  const startDow = firstDate.getDay();
  const weeks: (ContributionDay | null)[][] = [];
  let currentWeek: (ContributionDay | null)[] = Array(startDow).fill(null);

  for (const day of contributions) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

function getMonthLabels(weeks: (ContributionDay | null)[][]) {
  const labels: { name: string; col: number }[] = [];
  let lastMonth = -1;

  weeks.forEach((week, colIndex) => {
    const firstValidDay = week.find(Boolean);
    if (firstValidDay) {
      const month = new Date(firstValidDay.date).getMonth();
      if (month !== lastMonth) {
        labels.push({ name: MONTH_NAMES[month], col: colIndex });
        lastMonth = month;
      }
    }
  });

  return labels;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function GitHubHeatmap({ username }: { username: string }) {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    date: '',
    count: 0,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const loadData = useCallback(async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    setLoading(true);
    setError(false);

    try {
      const res = await fetch('/api/github', { signal: controller.signal });
      if (!res.ok) throw new Error('Failed to load GitHub contributions');
      const json: ApiResponse = await res.json();
      if (!Array.isArray(json.contributions)) {
        throw new Error('Malformed contribution payload');
      }
      setData(json);
    } catch {
      setError(true);
      setData(null);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const weeks = data ? buildWeeks(data.contributions) : [];
  const monthLabels = getMonthLabels(weeks);
  const totalCommits = data?.total?.lastYear ?? 0;
  const contributions = data?.contributions ?? [];

  const activeDays = contributions.filter((d) => d.count > 0).length;
  const peakDay = contributions.reduce((max, d) => (d.count > max ? d.count : max), 0);

  let maxStreak = 0;
  let tempStreak = 0;
  for (const d of contributions) {
    if (d.count > 0) {
      tempStreak++;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  function handleCellEnter(e: React.MouseEvent, day: ContributionDay) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const parent = containerRef.current?.getBoundingClientRect();
    if (!parent) return;

    setTooltip({
      visible: true,
      x: rect.left - parent.left + rect.width / 2,
      y: rect.top - parent.top - 8,
      date: formatDate(day.date),
      count: day.count,
    });
  }

  const profileUrl = `https://github.com/${username}`;

  const statItems = [
    {
      label: 'Contributions',
      value: loading ? null : data ? totalCommits.toLocaleString() : '—',
      icon: GitCommit,
      color: '#10b981',
    },
    {
      label: 'Active Days',
      value: loading ? null : data ? activeDays.toLocaleString() : '—',
      icon: Calendar,
      color: '#35E4FF',
    },
    {
      label: 'Longest Streak',
      value: loading ? null : data ? `${maxStreak}d` : '—',
      icon: Trophy,
      color: '#f7c948',
    },
    {
      label: 'Peak Day',
      value: loading ? null : data ? peakDay.toLocaleString() : '—',
      icon: Flame,
      color: '#f97316',
    },
  ];

  return (
    <div className="w-full">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3"
            style={{
              background: 'rgba(16,185,129,0.12)',
              color: '#34d399',
              border: '1px solid rgba(16,185,129,0.3)',
            }}
          >
            <GitCommit className="w-3.5 h-3.5" aria-hidden="true" />
            GitHub Activity
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#EAF0FF]">
            Contribution <span className="gradient-text">Graph</span>
          </h2>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm mt-2 inline-flex items-center gap-1.5 font-medium text-emerald-400 hover:text-emerald-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF] rounded"
            style={{ textDecoration: 'none' }}
          >
            <span>github.com/{username}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          {statItems.map(({ label, value, icon: IconComp, color }) => (
            <div
              key={label}
              className="p-3 sm:p-4 rounded-xl flex flex-col gap-1"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: `1px solid ${color}28`,
              }}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#96A2C6]">
                <span>{label}</span>
                <IconComp className="w-3.5 h-3.5 flex-shrink-0" style={{ color }} aria-hidden="true" />
              </div>
              <div className="text-lg sm:text-2xl font-black text-[#EAF0FF]">
                {value === null ? (
                  <span
                    className="inline-block h-6 w-12 rounded bg-white/10 animate-pulse align-middle"
                    aria-label={`Loading ${label}`}
                  />
                ) : (
                  value
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Heatmap Container */}
      <div
        ref={containerRef}
        className="relative p-5 sm:p-7 rounded-2xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(16,185,129,0.05) 0%, rgba(10,10,26,0.92) 100%)',
          border: '1px solid rgba(16,185,129,0.2)',
        }}
      >
        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-3 py-4" role="status" aria-label="Loading GitHub contribution graph">
            <div className="h-3 w-48 rounded bg-white/10 animate-pulse" />
            <div className="grid grid-cols-12 sm:grid-cols-26 gap-1.5">
              {Array.from({ length: 78 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-3 rounded-sm bg-emerald-500/10 animate-pulse"
                />
              ))}
            </div>
            <span className="sr-only">Loading GitHub contributions</span>
          </div>
        )}

        {/* Error State with Profile Link + Retry */}
        {!loading && error && (
          <div className="text-center py-10 px-4 space-y-4">
            <p className="text-sm text-[#b8c3e0]">
              Unable to load the live GitHub contribution graph right now. You can view my commits and repositories directly on GitHub.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-[#04060f] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                style={{ background: '#10b981', textDecoration: 'none' }}
              >
                <span>View GitHub Profile</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold text-[#EAF0FF] bg-white/5 border border-white/15 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}

        {/* Loaded Heatmap */}
        {!loading && !error && data && (
          <div className="overflow-x-auto custom-scrollbar pb-2">
            <div style={{ minWidth: 720 }}>
              {/* Month Header Labels */}
              <div className="flex mb-2 text-[11px] font-medium text-[#96A2C6]" style={{ paddingLeft: 30 }}>
                {monthLabels.map((m, i) => (
                  <div
                    key={`${m.name}-${i}`}
                    style={{ position: 'relative', left: m.col * 14, marginRight: -20, whiteSpace: 'nowrap' }}
                  >
                    {m.name}
                  </div>
                ))}
              </div>

              {/* Grid Body */}
              <div className="flex gap-2">
                <div
                  className="flex flex-col justify-between text-[10px] font-medium py-0.5 text-[#96A2C6]"
                  style={{ width: 22, flexShrink: 0 }}
                >
                  {DAY_LABELS.map((lbl, idx) => (
                    <span key={idx} className="h-3 leading-3">
                      {lbl}
                    </span>
                  ))}
                </div>

                <div className="flex gap-1 flex-1">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1">
                      {week.map((day, dIdx) => (
                        <div
                          key={dIdx}
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: 3,
                            background: day ? LEVEL_COLORS[day.level] : 'rgba(255,255,255,0.04)',
                            border:
                              day?.level === 4
                                ? '1px solid rgba(16,185,129,0.9)'
                                : '1px solid rgba(255,255,255,0.06)',
                            cursor: day ? 'pointer' : 'default',
                          }}
                          className="transition-transform duration-150 hover:scale-125"
                          onMouseEnter={day ? (e) => handleCellEnter(e, day) : undefined}
                          onMouseLeave={() => setTooltip((t) => ({ ...t, visible: false }))}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Legend */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/10">
                <span className="text-xs text-[#96A2C6] font-medium">
                  Showing <strong className="text-emerald-400 font-semibold">{totalCommits}</strong> contributions in the last year
                </span>
                <div className="flex items-center gap-1.5 text-xs text-[#96A2C6]">
                  <span>Less</span>
                  {LEVEL_COLORS.map((bg, idx) => (
                    <div
                      key={idx}
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: 3,
                        background: bg,
                        border: idx === 4 ? '1px solid rgba(16,185,129,0.9)' : '1px solid rgba(255,255,255,0.06)',
                      }}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hover Tooltip */}
        {tooltip.visible && (
          <div
            style={{
              position: 'absolute',
              left: tooltip.x,
              top: tooltip.y,
              transform: 'translate(-50%, -100%)',
              pointerEvents: 'none',
              zIndex: 50,
              background: 'rgba(10,14,28,0.96)',
              border: '1px solid rgba(16,185,129,0.4)',
              borderRadius: 8,
              padding: '6px 12px',
              whiteSpace: 'nowrap',
            }}
          >
            <div className="text-xs font-bold" style={{ color: tooltip.count > 0 ? '#34d399' : '#96A2C6' }}>
              {tooltip.count === 0
                ? 'No contributions'
                : `${tooltip.count} contribution${tooltip.count !== 1 ? 's' : ''}`}
            </div>
            <div className="text-[11px] text-[#96A2C6]">{tooltip.date}</div>
          </div>
        )}
      </div>
    </div>
  );
}
