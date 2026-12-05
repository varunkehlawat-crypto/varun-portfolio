'use client';

import { useEffect } from 'react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error digest only in development or external telemetry
    if (process.env.NODE_ENV !== 'production') {
      console.error(error);
    }
  }, [error]);

  return (
    <main className="min-h-screen bg-[#070A14] text-[#EAF0FF] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-mono uppercase tracking-widest text-red-400 mb-3">
        Unexpected Error
      </p>
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
        Something went wrong
      </h1>
      <p className="text-sm sm:text-base text-[#96A2C6] max-w-md mb-8">
        An unexpected error occurred while rendering this page. You can retry below or return to the homepage.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-xl text-sm font-semibold text-[#04060f] transition-opacity hover:opacity-90"
          style={{ background: 'var(--grad)' }}
        >
          Try Again
        </button>
        <a
          href="/"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-xl text-sm font-semibold text-[#EAF0FF] bg-white/5 border border-white/15 hover:bg-white/10 transition-colors"
          style={{ textDecoration: 'none' }}
        >
          Go Home
        </a>
      </div>
    </main>
  );
}
