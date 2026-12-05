'use client';

import { useState } from 'react';
import { Check, Copy, Mail, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/frontend/components/icons';

interface ContactSectionProps {
  email: string;
  linkedin: string;
  github: string;
}

interface FormState {
  name: string;
  email: string;
  message: string;
  website: string; // Honeypot field for spam bots
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ email, linkedin, github }: ContactSectionProps) {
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
      // Fallback for older browsers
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
            : 'Could not send your message. Please try again or email me directly.'
        );
      }
    } catch {
      setStatus('error');
      setFeedback('Network error while sending your message. Please try again or use the direct email link.');
    }
  }

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 relative overflow-hidden" id="contact">
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" aria-hidden="true" />
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-10 sm:mb-14">
          <p className="text-xs tracking-widest uppercase font-semibold mb-2 text-[#35E4FF]">
            Get In Touch
          </p>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-3 text-[#EAF0FF]">
            Contact <span className="gradient-text">Me</span>
          </h2>
          <p className="text-sm sm:text-base max-w-xl mx-auto text-[#96A2C6]">
            Open to Full-Stack Developer internships and fresher roles. Send a message below or reach out directly via email or LinkedIn.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-start">
          {/* Left: Direct contact channels */}
          <div className="space-y-4">
            {/* Email card with mailto + Copy email button */}
            <div className="p-4 sm:p-5 rounded-2xl glass border border-white/10 flex flex-col gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: 'rgba(167,139,250,0.16)',
                    border: '1px solid rgba(167,139,250,0.35)',
                  }}
                >
                  <Mail className="w-5 h-5 text-[#a78bfa]" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold tracking-wider uppercase text-[#96A2C6]">
                    Email
                  </div>
                  <a
                    href={`mailto:${email}`}
                    className="text-sm font-medium text-[#EAF0FF] hover:text-[#35E4FF] transition-colors break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF] rounded"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-[#04060f] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                  style={{ background: 'var(--grad)', textDecoration: 'none' }}
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  Email Directly
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-[#EAF0FF] bg-white/5 border border-white/15 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                  aria-live="polite"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">Copied email</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copy email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* LinkedIn card */}
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl glass border border-white/10 hover:border-[#35E4FF]/40 transition-colors min-h-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
              style={{ textDecoration: 'none' }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: 'rgba(10,102,194,0.2)',
                  border: '1px solid rgba(10,102,194,0.45)',
                }}
              >
                <LinkedinIcon className="w-5 h-5 text-[#38bdf8]" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold tracking-wider uppercase text-[#96A2C6]">
                  LinkedIn
                </div>
                <div className="text-sm font-medium text-[#EAF0FF] truncate">
                  linkedin.com/in/varun-kehlawat-662a81379
                </div>
              </div>
            </a>

            {/* GitHub card */}
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl glass border border-white/10 hover:border-[#35E4FF]/40 transition-colors min-h-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
              style={{ textDecoration: 'none' }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: 'rgba(16,185,129,0.16)',
                  border: '1px solid rgba(16,185,129,0.35)',
                }}
              >
                <GithubIcon className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold tracking-wider uppercase text-[#96A2C6]">
                  GitHub
                </div>
                <div className="text-sm font-medium text-[#EAF0FF] truncate">
                  github.com/varunkehlawat-crypto
                </div>
              </div>
            </a>
          </div>

          {/* Right: Contact Form */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white/[0.03] border border-white/10">
            <h3 className="text-lg font-bold mb-5 text-[#EAF0FF]">Send a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Honeypot field — hidden from humans, catches automated bots */}
              <div
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}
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

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold tracking-wider uppercase mb-2 text-[#96A2C6]"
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#EAF0FF] placeholder:text-[#6e7ca0] focus:outline-none focus:border-[#35E4FF] focus:ring-2 focus:ring-[#35E4FF]/30 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold tracking-wider uppercase mb-2 text-[#96A2C6]"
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#EAF0FF] placeholder:text-[#6e7ca0] focus:outline-none focus:border-[#35E4FF] focus:ring-2 focus:ring-[#35E4FF]/30 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold tracking-wider uppercase mb-2 text-[#96A2C6]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Share details about the role, internship, or project..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  disabled={status === 'sending'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-[#EAF0FF] placeholder:text-[#6e7ca0] resize-y focus:outline-none focus:border-[#35E4FF] focus:ring-2 focus:ring-[#35E4FF]/30 disabled:opacity-60"
                />
              </div>

              {status === 'success' && feedback && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-xs sm:text-sm text-emerald-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{feedback}</span>
                </div>
              )}

              {status === 'error' && feedback && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs sm:text-sm text-red-200"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{feedback}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                style={{
                  background: 'var(--grad)',
                  color: '#04060f',
                }}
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
