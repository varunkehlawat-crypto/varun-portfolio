'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (res.ok) {
        router.push('/admin/dashboard');
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Invalid credentials');
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#070707] text-[#F4F1EA] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full bg-[#E8552E]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md glass-panel rounded-3xl p-7 sm:p-10">
        <div className="mb-8 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E8552E]/12 border border-[#E8552E]/35 flex items-center justify-center text-[#E8552E]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] tracking-tight">
              Admin Sign In
            </h1>
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#8E8880] mt-1.5">
              Portfolio Workspace
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A8A298] mb-2"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@domain.com"
              autoComplete="email"
              required
              autoFocus
              disabled={loading}
              className="glass-input w-full min-h-[46px] px-4 py-3 rounded-xl text-sm text-[#F4F1EA] placeholder:text-[#8E8880] focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A8A298] mb-2"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter passphrase"
              autoComplete="current-password"
              required
              disabled={loading}
              className="glass-input w-full min-h-[46px] px-4 py-3 rounded-xl text-sm text-[#F4F1EA] placeholder:text-[#8E8880] focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-950/40 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] py-3 px-5 rounded-full font-medium text-sm bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(232,85,46,0.28)]"
          >
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </main>
  );
}
