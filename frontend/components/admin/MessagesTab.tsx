'use client';

import { useState } from 'react';
import { Check, Copy, Mail, RefreshCw, Trash2 } from 'lucide-react';
import type { ContactMessageRecord, MessageStatus } from '@/backend/lib/portfolio-types';

interface MessagesTabProps {
  messages: ContactMessageRecord[];
  onUpdateStatus: (id: string, status: MessageStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
}

const STATUS_FILTERS: (MessageStatus | 'all')[] = ['all', 'unread', 'read', 'replied', 'archived'];

export function MessagesTab({
  messages,
  onUpdateStatus,
  onDelete,
  onRefresh,
}: MessagesTabProps) {
  const [filter, setFilter] = useState<MessageStatus | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleMessages =
    filter === 'all' ? messages : messages.filter((m) => m.status === filter);

  async function copyEmail(id: string, email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-1">
            Contact Leads
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA]">
            Messages <span className="italic text-[#E8552E]">Inbox</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="min-h-[44px] px-4 rounded-full glass-card inline-flex items-center gap-2 text-xs text-[#F4F1EA] hover:border-[#E8552E] self-start"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => {
          const active = filter === st;
          const count =
            st === 'all' ? messages.length : messages.filter((m) => m.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              aria-pressed={active}
              className={`min-h-[38px] px-3.5 rounded-full font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                active
                  ? 'bg-[#E8552E] text-[#070707] font-semibold'
                  : 'bg-white/[0.04] border border-white/[0.1] text-[#C8C2B8] hover:border-[#E8552E]'
              }`}
            >
              {st} ({count})
            </button>
          );
        })}
      </div>

      {visibleMessages.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-sm text-[#8E8880]">
          No contact messages in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl p-5 sm:p-6 space-y-4 ${
                msg.status === 'unread' ? 'glass-card-active' : 'glass-card'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-2xl text-[#F4F1EA]">{msg.name}</h2>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.12] text-[#FF7849]">
                      {msg.status}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[#A8A298] mt-1">{msg.email}</p>
                </div>

                <span className="font-mono text-[11px] text-[#8E8880]">
                  {new Date(msg.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-black/30 border border-white/[0.07] text-sm leading-relaxed text-[#E4DFD6] whitespace-pre-wrap">
                {msg.message}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: Message from ${msg.name}`)}`}
                    className="min-h-[40px] px-4 rounded-full bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] font-medium text-xs inline-flex items-center gap-1.5"
                    style={{ textDecoration: 'none' }}
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reply</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => copyEmail(msg.id, msg.email)}
                    className="min-h-[40px] px-3.5 rounded-full glass-card text-xs text-[#F4F1EA] inline-flex items-center gap-1.5 hover:border-[#E8552E]"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#A8A298]" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status for ${msg.name}`}
                    value={msg.status}
                    onChange={(e) => onUpdateStatus(msg.id, e.target.value as MessageStatus)}
                    className="glass-input min-h-[40px] px-3 rounded-xl text-xs font-mono text-[#F4F1EA] bg-[#131210]"
                  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => onDelete(msg.id)}
                    aria-label={`Delete message from ${msg.name}`}
                    className="min-w-[40px] min-h-[40px] rounded-xl border border-red-400/25 bg-red-950/25 inline-flex items-center justify-center text-red-200 hover:bg-red-950/45"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
