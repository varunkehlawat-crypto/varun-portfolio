'use client';

import { useState } from 'react';
import {
  Activity,
  ExternalLink,
  FolderKanban,
  Layers,
  LogOut,
  Mail,
  Menu,
  Sliders,
  X,
} from 'lucide-react';

import type { DataSource } from '@/server/types/portfolio';

export type AdminTabId = 'overview' | 'settings' | 'projects' | 'skills' | 'messages';

interface AdminShellProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  unreadCount: number;
  storageMode: DataSource;
  toast: { type: 'success' | 'error'; text: string } | null;
  onLogout: () => void;
  children: React.ReactNode;
}

const TABS: readonly { id: AdminTabId; label: string; icon: typeof Activity }[] = [
  { id: 'overview', label: 'Overview & Activity', icon: Activity },
  { id: 'settings', label: 'Site Content & 3D', icon: Sliders },
  { id: 'projects', label: 'Projects Manager', icon: FolderKanban },
  { id: 'skills', label: 'Skills & Process', icon: Layers },
  { id: 'messages', label: 'Messages Inbox', icon: Mail },
];

export function AdminShell({
  activeTab,
  onSelectTab,
  unreadCount,
  storageMode,
  toast,
  onLogout,
  children,
}: AdminShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = (
    <nav aria-label="Dashboard sections" className="space-y-1.5">
      {TABS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectTab(item.id);
              setDrawerOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
              active
                ? 'glass-card-active text-[#F4F1EA]'
                : 'text-[#A8A298] hover:text-[#F4F1EA] hover:bg-white/[0.04] border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={`w-4 h-4 flex-shrink-0 ${
                  active ? 'text-[#E8552E]' : 'text-[#8E8880]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </span>

            {item.id === 'messages' && unreadCount > 0 && (
              <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E8552E] text-[#070707]">
                {unreadCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#070707] text-[#F4F1EA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-64 lg:fixed lg:inset-y-0 border-r border-white/[0.08] bg-[#0B0A09]/95 backdrop-blur-xl p-5">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2 px-1">
            <div>
              <div className="font-serif text-xl text-[#F4F1EA]">
                Varun <span className="italic text-[#E8552E]">Admin</span>
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8880] mt-0.5">
                {storageMode === 'mongodb' ? 'MongoDB Connected' : 'Local / Fallback Mode'}
              </div>
            </div>
          </div>

          {navItems}
        </div>

        <div className="space-y-2 pt-4 border-t border-white/[0.08]">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] px-3.5 rounded-xl glass-card flex items-center justify-between text-xs font-medium text-[#F4F1EA] hover:border-[#E8552E]"
            style={{ textDecoration: 'none' }}
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-red-400/25 bg-red-950/25 text-xs font-medium text-red-200 hover:bg-red-950/45 transition-colors flex items-center justify-between"
          >
            <span>Sign Out</span>
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#070707]/85 backdrop-blur-xl border-b border-white/[0.08] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <div className="font-serif text-lg text-[#F4F1EA]">
            Varun <span className="italic text-[#E8552E]">Admin</span>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E8880]">
            {storageMode === 'mongodb' ? 'MongoDB' : 'Fallback Mode'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 rounded-full glass-card inline-flex items-center gap-1.5 text-xs text-[#F4F1EA]"
            style={{ textDecoration: 'none' }}
          >
            <span>Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin navigation drawer"
            className="min-w-[44px] min-h-[44px] rounded-full border border-white/[0.14] inline-flex items-center justify-center text-[#F4F1EA]"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] h-full bg-[#0E0D0C] border-r border-white/[0.1] p-5 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-serif text-xl text-[#F4F1EA]">
                  Varun <span className="italic text-[#E8552E]">Admin</span>
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close admin navigation drawer"
                  className="min-w-[44px] min-h-[44px] rounded-full border border-white/[0.14] inline-flex items-center justify-center text-[#F4F1EA]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {navItems}
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-red-400/25 bg-red-950/25 text-xs font-medium text-red-200 flex items-center justify-between"
            >
              <span>Sign Out</span>
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64">
        <div className="max-w-6xl mx-auto p-4 sm:p-8">{children}</div>
      </main>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium border shadow-2xl backdrop-blur-md ${
            toast.type === 'error'
              ? 'bg-red-950/90 border-red-400/40 text-red-100'
              : 'bg-[#0E0D0C]/95 border-[#E8552E]/50 text-[#F4F1EA]'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
