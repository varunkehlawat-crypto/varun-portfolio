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
    if (process.env.NODE_ENV !== 'production') {
      console.error(error);
    }
  }, [error]);

  return (
    <main className="min-h-screen bg-[#070707] text-[#F4F1EA] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#E8552E] mb-3">
        Unexpected Error
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl tracking-tight mb-4">
        Something <span className="italic text-[#E8552E]">went wrong</span>
      </h1>
      <p className="text-sm sm:text-base text-[#8E8880] max-w-md mb-8">
        An unexpected error occurred while rendering this page. You can retry below or return to the homepage.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-full text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
        >
          Try Again
        </button>
        <a
          href="/"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-full text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.18)] hover:border-[#E8552E] transition-colors"
          style={{ textDecoration: 'none' }}
        >
          Go Home
        </a>
      </div>
    </main>
  );
}
