import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#070A14] text-[#EAF0FF] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-mono uppercase tracking-widest text-[#35E4FF] mb-3">
        Error 404
      </p>
      <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
        Page Not Found
      </h1>
      <p className="text-sm sm:text-base text-[#96A2C6] max-w-md mb-8">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-xl text-sm font-semibold text-[#04060f] transition-opacity hover:opacity-90"
        style={{ background: 'var(--grad)', textDecoration: 'none' }}
      >
        Back to Portfolio
      </Link>
    </main>
  );
}
