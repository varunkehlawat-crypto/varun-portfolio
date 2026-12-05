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
    <section
      id="contact"
      data-shape="sphere"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
            Contact
          </p>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
            Let&apos;s build something <span className="italic text-[#E8552E]">solid</span>.
          </h2>
          <p className="text-sm sm:text-base text-[#C8C2B8] mt-3 leading-relaxed">
            Open to Full-Stack Developer internships and fresher roles. Send a message below or reach out directly via email or LinkedIn.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-start">
          {/* Left: Direct contact channels */}
          <div className="space-y-4">
            {/* Email card with mailto + Copy email button */}
            <div className="p-5 rounded-2xl bg-[#0E0D0C]/90 border border-[rgba(244,241,234,0.09)] flex flex-col gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#131210] border border-[rgba(232,85,46,0.35)]">
                  <Mail className="w-5 h-5 text-[#E8552E]" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E8880]">
                    Email
                  </div>
                  <a
                    href={`mailto:${email}`}
                    className="text-sm font-medium text-[#F4F1EA] hover:text-[#E8552E] transition-colors break-all"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
                  style={{ textDecoration: 'none' }}
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Email Directly</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.14)] hover:border-[#E8552E] transition-colors"
                  aria-live="polite"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
                      <span className="text-[#FF7849]">Copied email</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#8E8880]" aria-hidden="true" />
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
              className="flex items-center gap-3.5 p-5 rounded-2xl bg-[#0E0D0C]/90 border border-[rgba(244,241,234,0.09)] hover:border-[rgba(232,85,46,0.45)] transition-colors min-h-[72px]"
              style={{ textDecoration: 'none' }}
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#131210] border border-[rgba(244,241,234,0.12)]">
                <LinkedinIcon className="w-5 h-5 text-[#F4F1EA]" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E8880]">
                  LinkedIn
                </div>
                <div className="text-sm font-medium text-[#F4F1EA] truncate">
                  linkedin.com/in/varun-kehlawat-662a81379
                </div>
              </div>
            </a>

            {/* GitHub card */}
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-5 rounded-2xl bg-[#0E0D0C]/90 border border-[rgba(244,241,234,0.09)] hover:border-[rgba(232,85,46,0.45)] transition-colors min-h-[72px]"
              style={{ textDecoration: 'none' }}
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#131210] border border-[rgba(244,241,234,0.12)]">
                <GithubIcon className="w-5 h-5 text-[#F4F1EA]" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8E8880]">
                  GitHub
                </div>
                <div className="text-sm font-medium text-[#F4F1EA] truncate">
                  github.com/varunkehlawat-crypto
                </div>
              </div>
            </a>
          </div>

          {/* Right: Contact Form */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0E0D0C]/90 border border-[rgba(244,241,234,0.09)]">
            <h3 className="font-serif text-2xl text-[#F4F1EA] mb-5">Send a Message</h3>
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
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] mb-2 text-[#8E8880]"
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#131210] border border-[rgba(244,241,234,0.12)] text-sm text-[#F4F1EA] placeholder:text-[#8E8880] focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] mb-2 text-[#8E8880]"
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#131210] border border-[rgba(244,241,234,0.12)] text-sm text-[#F4F1EA] placeholder:text-[#8E8880] focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] mb-2 text-[#8E8880]"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#131210] border border-[rgba(244,241,234,0.12)] text-sm text-[#F4F1EA] placeholder:text-[#8E8880] resize-y focus:outline-none focus:border-[#E8552E] focus:ring-2 focus:ring-[#E8552E]/30 disabled:opacity-60"
                />
              </div>

              {status === 'success' && feedback && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#131210] border border-[#E8552E]/50 text-xs sm:text-sm text-[#F4F1EA]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#E8552E] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{feedback}</span>
                </div>
              )}

              {status === 'error' && feedback && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-950/40 border border-red-400/40 text-xs sm:text-sm text-red-200"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{feedback}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full min-h-[48px] px-5 py-3 rounded-full font-medium text-sm flex items-center justify-center gap-2 bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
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
