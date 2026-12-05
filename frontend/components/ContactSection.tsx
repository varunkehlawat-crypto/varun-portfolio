'use client';

import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/frontend/components/icons';

interface ContactSectionProps {
  email: string;
  linkedin: string;
  github: string;
  availabilityEnabled?: boolean;
  availabilityLabel?: string;
}

interface FormState {
  name: string;
  email: string;
  message: string;
  website: string; // Honeypot field for spam bots
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({
  email,
  linkedin,
  github,
  availabilityEnabled = true,
  availabilityLabel = 'Open to Internships & Fresher Roles',
}: ContactSectionProps) {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    message: '',
    website: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string>('');
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  function validateClient(): string | null {
    if (form.name.trim().length < 2) {
      return 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      return 'Please enter a message of at least 10 characters.';
    }
    if (form.message.trim().length > 2000) {
      return 'Message is too long (maximum 2000 characters).';
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationError = validateClient();
    if (validationError) {
      setStatus('error');
      setFeedback(validationError);
      return;
    }

    setStatus('sending');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setStatus('success');
        setFeedback('Thanks for reaching out. Your message has been received and I will reply shortly.');
        setForm({ name: '', email: '', message: '', website: '' });
      } else {
        setStatus('error');
        setFeedback(
          typeof data.error === 'string'
            ? data.error
            : 'Could not send your message. Please try again or email me directly.',
        );
      }
    } catch {
      setStatus('error');
      setFeedback('Network error while sending your message. Please try again or use the direct email link.');
    }
  }

  return (
    <section
      id="contact"
      data-shape="sphere"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-white/[0.08]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Unified Balanced Glassmorphic Split Container */}
        <div className="glass-panel rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left 5 cols: Editorial intro & frosted social/email channels */}
          <div className="lg:col-span-5 relative p-6 sm:p-9 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-white/[0.08]">
            <div
              className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#E8552E]/14 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 space-y-4">
              {availabilityEnabled && (
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#D6D0C6] px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1]">
                  <span
                    className="w-2 h-2 rounded-full bg-[#E8552E] animate-pulse flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span>{availabilityLabel}</span>
                </div>
              )}

              <h2 className="font-serif text-4xl sm:text-5xl tracking-tight text-[#F4F1EA] leading-[1.05]">
                Let&apos;s build something <span className="italic text-[#E8552E]">solid.</span>
              </h2>

              <p className="text-sm leading-relaxed text-[#B8B2A8]">
                Send a note through the inbox or reach out directly via email or social channels. Always glad to discuss full-stack roles or collaborations.
              </p>
            </div>

            <div className="relative z-10 space-y-3">
              {/* Frosted Email Channel Row */}
              <div className="rounded-2xl p-4 bg-white/[0.035] border border-white/[0.09] space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#E8552E]/12 border border-[#E8552E]/35">
                    <Mail className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A8A298]">
                      Email
                    </div>
                    <a
                      href={`mailto:${email}`}
                      className="text-sm font-medium text-[#F4F1EA] hover:text-[#FF7849] transition-colors break-all"
                      style={{ textDecoration: 'none' }}
                    >
                      {email}
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-xs font-medium text-[#F4F1EA] bg-white/[0.04] border border-white/[0.12] hover:border-[#E8552E] transition-colors flex-1"
                    aria-live="polite"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                        <span className="text-[#FF7849] whitespace-nowrap">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#A8A298]" aria-hidden="true" />
                        <span className="whitespace-nowrap">Copy Email</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-xs font-medium text-[#F4F1EA] bg-white/[0.04] border border-white/[0.12] hover:border-[#E8552E] transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    <span>Open Mail</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Balanced 2-col social tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.035] border border-white/[0.09] hover:border-[rgba(232,85,46,0.45)] transition-colors min-h-[68px]"
                  style={{ textDecoration: 'none' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-white/[0.05] border border-white/[0.1]">
                      <LinkedinIcon className="w-4 h-4 text-[#F4F1EA]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A8A298]">
                        LinkedIn
                      </div>
                      <div className="text-xs font-medium text-[#F4F1EA]">
                        View Profile
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#8E8880] group-hover:text-[#E8552E] transition-colors flex-shrink-0"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.035] border border-white/[0.09] hover:border-[rgba(232,85,46,0.45)] transition-colors min-h-[68px]"
                  style={{ textDecoration: 'none' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-white/[0.05] border border-white/[0.1]">
                      <GithubIcon className="w-4 h-4 text-[#F4F1EA]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A8A298]">
                        GitHub
                      </div>
                      <div className="text-xs font-medium text-[#F4F1EA]">
                        View Repos
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#8E8880] group-hover:text-[#E8552E] transition-colors flex-shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-white/[0.08] font-mono text-[11px] text-[#A8A298]">
              Based in India · Typically replies within 24h
            </div>
          </div>

          {/* Right 7 cols: Frosted Contact Form */}
          <div className="lg:col-span-7 p-6 sm:p-9 bg-black/25 flex flex-col justify-center">
            <div className="flex items-center justify-between gap-3 mb-6">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F1EA]">
                Send a Message
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.1] text-[#A8A298]">
                Direct Inbox
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Honeypot field — hidden from humans, catches automated bots */}
              <div
                style={{
                  position: 'absolute',
                  left: '-9999px',
                  width: 1,
                  height: 1,
                  overflow: 'hidden',
                }}
                aria-hidden="true"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] mb-2 text-[#A8A298]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    required
                    minLength={2}
                    maxLength={100}
                    disabled={status === 'sending'}
                    className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA] placeholder:text-[#9C968D] focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] mb-2 text-[#A8A298]"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="jane@company.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    required
                    maxLength={160}
                    disabled={status === 'sending'}
                    className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA] placeholder:text-[#9C968D] focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298]"
                  >
                    Message
                  </label>
                  <span className="font-mono text-[10px] text-[#8E8880]">
                    {form.message.length} / 2000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Share details about the role, internship, or project..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  disabled={status === 'sending'}
                  className="glass-input w-full px-3.5 py-3 rounded-xl text-sm text-[#F4F1EA] placeholder:text-[#9C968D] resize-y focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60 transition-colors"
                />
              </div>

              {status === 'success' && feedback && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white/[0.04] border border-[#E8552E]/50 text-xs sm:text-sm text-[#F4F1EA]"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#E8552E] flex-shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{feedback}</span>
                </div>
              )}

              {status === 'error' && feedback && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-950/40 border border-red-400/40 text-xs sm:text-sm text-red-200"
                >
                  <AlertCircle
                    className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{feedback}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full min-h-[48px] px-5 py-3 rounded-full font-medium text-sm flex items-center justify-center gap-2 bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-all shadow-[0_10px_28px_rgba(232,85,46,0.28)] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{status === 'sending' ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
